package middleware

import (
	"net/http"
)

// EnforceHTTPS redirects HTTP requests to HTTPS in production.
// Checks X-Forwarded-Proto header set by Traefik reverse proxy.
// The allowedHost parameter prevents open redirect attacks by validating
// the Host header against a known-good value. If allowedHost is empty,
// host validation is skipped (for development use only).
func EnforceHTTPS(allowedHost string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			proto := r.Header.Get("X-Forwarded-Proto")
			if proto == "http" {
				if allowedHost != "" && r.Host != allowedHost {
					http.Error(w, "Bad Request", http.StatusBadRequest)
					return
				}
				httpsURL := "https://" + allowedHost + r.RequestURI
				if allowedHost == "" {
					httpsURL = "https://" + r.Host + r.RequestURI
				}
				http.Redirect(w, r, httpsURL, http.StatusMovedPermanently)
				return
			}
			next.ServeHTTP(w, r)
		})
	}
}
