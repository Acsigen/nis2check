package middleware

import (
	"net/http"
	"net/url"
	"path"
	"strings"
)

// EnforceHTTPS redirects HTTP requests to HTTPS.
// Redirect targets are built from trusted config only.
func EnforceHTTPS(allowedHost string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			proto := r.Header.Get("X-Forwarded-Proto")
			if proto == "http" {
				if allowedHost == "" {
					http.Error(w, "Server Misconfigured", http.StatusInternalServerError)
					return
				}
				if !strings.EqualFold(r.Host, allowedHost) {
					http.Error(w, "Misdirected Request", http.StatusMisdirectedRequest)
					return
				}

				requestURL, err := url.ParseRequestURI(r.RequestURI)
				if err != nil {
					http.Error(w, "Bad Request", http.StatusBadRequest)
					return
				}
				normalizedPath := path.Clean("/" + requestURL.Path)
				if normalizedPath == "." {
					normalizedPath = "/"
				}
				httpsURL := (&url.URL{
					Scheme:   "https",
					Host:     allowedHost,
					Path:     normalizedPath,
					RawQuery: requestURL.RawQuery,
				}).String()

				http.Redirect(w, r, httpsURL, http.StatusMovedPermanently)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
