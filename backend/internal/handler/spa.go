package handler

import (
	"io/fs"
	"log/slog"
	"net/http"
	"path"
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
		// Clean the path and strip leading slash
		reqPath := path.Clean(r.URL.Path)
		filePath := strings.TrimPrefix(reqPath, "/")

		// Reject path traversal attempts
		if strings.Contains(filePath, "..") {
			http.Error(w, "Bad Request", http.StatusBadRequest)
			return
		}

		// Try to serve the actual file if it exists (favicon.svg, fonts, etc.)
		if filePath != "" && distFS != nil {
			if f, err := distFS.Open(filePath); err == nil {
				f.Close()
				http.FileServerFS(distFS).ServeHTTP(w, r)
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
