package handler

import (
	"io/fs"
	"log/slog"
	"net/http"
	"net/url"
	"path"
	"regexp"
	"strings"
)

// NewSPAHandler returns a handler that serves static files from the embedded
// filesystem. If the requested file exists in dist/, it is served directly
// (e.g. favicon.svg, font files). Otherwise, index.html is served as a
// fallback for client-side routing.
func NewSPAHandler(staticFiles fs.FS) http.HandlerFunc {
	distFS, err := fs.Sub(staticFiles, "dist")
	if err != nil {
		slog.Error("failed to create dist sub-filesystem", "error", err)
	}

	return func(w http.ResponseWriter, r *http.Request) {
		filePath, err := sanitizeAssetPath(r)
		if err != nil {
			http.Error(w, "Bad Request", http.StatusBadRequest)
			return
		}

		// Serve static files only when the sanitized path exists in dist/.
		if filePath != "" && distFS != nil {
			if stat, err := fs.Stat(distFS, filePath); err == nil && !stat.IsDir() {
				http.ServeFileFS(w, r, distFS, filePath)
				return
			}
		}

		// Fallback: serve index.html for client-side routing
		indexHTML, err := fs.ReadFile(staticFiles, "dist/index.html")
		if err != nil {
			slog.Error("failed to read index.html", "error", err)
			http.Error(w, "Internal Server Error", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		w.Header().Set("Cache-Control", "no-cache")

		if _, err := w.Write(indexHTML); err != nil {
			slog.Error("failed to write index.html response", "error", err)
		}
	}
}

var windowsDrivePath = regexp.MustCompile(`^[A-Za-z]:`)

func sanitizeAssetPath(r *http.Request) (string, error) {
	escapedPath := r.URL.EscapedPath()
	decodedPath := r.URL.Path

	if strings.ContainsRune(decodedPath, '\x00') || strings.ContainsRune(decodedPath, '\\') {
		return "", fs.ErrInvalid
	}

	toCheck := []string{escapedPath}
	for i := 0; i < 2; i++ {
		unescaped, err := url.PathUnescape(toCheck[len(toCheck)-1])
		if err != nil {
			return "", fs.ErrInvalid
		}
		toCheck = append(toCheck, unescaped)
		if unescaped == toCheck[len(toCheck)-2] {
			break
		}
	}

	for _, candidate := range toCheck {
		if strings.ContainsRune(candidate, '\x00') || hasTraversalSegment(candidate) {
			return "", fs.ErrInvalid
		}
	}

	cleanPath := path.Clean("/" + decodedPath)
	relPath := strings.TrimPrefix(cleanPath, "/")
	if relPath == "." {
		relPath = ""
	}

	if relPath == "" {
		return "", nil
	}
	if strings.ContainsRune(relPath, '\\') || strings.ContainsRune(relPath, '\x00') {
		return "", fs.ErrInvalid
	}
	if windowsDrivePath.MatchString(relPath) || strings.HasPrefix(relPath, "/") {
		return "", fs.ErrInvalid
	}
	if hasTraversalSegment(relPath) {
		return "", fs.ErrInvalid
	}

	return relPath, nil
}

func hasTraversalSegment(p string) bool {
	for _, segment := range strings.Split(strings.ReplaceAll(p, "\\", "/"), "/") {
		if segment == ".." {
			return true
		}
	}
	return false
}
