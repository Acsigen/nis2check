package middleware

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"
)

func TestEnforceHTTPS_RedirectsToConfiguredHost(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	})
	h := EnforceHTTPS("app.example.com")(next)

	req := httptest.NewRequest(http.MethodGet, "http://app.example.com/a/../dashboard?q=1", nil)
	req.Host = "app.example.com"
	req.Header.Set("X-Forwarded-Proto", "http")
	rec := httptest.NewRecorder()

	h.ServeHTTP(rec, req)

	if rec.Code != http.StatusMovedPermanently {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMovedPermanently)
	}
	if got := rec.Header().Get("Location"); got != "https://app.example.com/dashboard?q=1" {
		t.Fatalf("location = %q, want %q", got, "https://app.example.com/dashboard?q=1")
	}
}

func TestEnforceHTTPS_RejectsForgedHost(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	})
	h := EnforceHTTPS("app.example.com")(next)

	req := httptest.NewRequest(http.MethodGet, "http://evil.example.com/dashboard", nil)
	req.Host = "evil.example.com"
	req.Header.Set("X-Forwarded-Proto", "http")
	rec := httptest.NewRecorder()

	h.ServeHTTP(rec, req)

	if rec.Code != http.StatusMisdirectedRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMisdirectedRequest)
	}
	if got := rec.Header().Get("Location"); got != "" {
		t.Fatalf("unexpected location header: %q", got)
	}
}

func TestEnforceHTTPS_RejectsMalformedRequestURI(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	})
	h := EnforceHTTPS("app.example.com")(next)

	req := &http.Request{
		Method:     http.MethodGet,
		Host:       "app.example.com",
		RequestURI: "/%zz",
		URL:        &url.URL{Path: "/%zz"},
		Header:     make(http.Header),
	}
	req.Header.Set("X-Forwarded-Proto", "http")
	rec := httptest.NewRecorder()

	h.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
}

func TestEnforceHTTPS_RejectsEmptyAllowedHost(t *testing.T) {
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusNoContent)
	})
	h := EnforceHTTPS("")(next)

	req := httptest.NewRequest(http.MethodGet, "http://app.example.com/dashboard", nil)
	req.Host = "app.example.com"
	req.Header.Set("X-Forwarded-Proto", "http")
	rec := httptest.NewRecorder()

	h.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusInternalServerError)
	}
}

func TestEnforceHTTPS_AllowsHTTPSRequests(t *testing.T) {
	called := false
	next := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		called = true
		w.WriteHeader(http.StatusNoContent)
	})
	h := EnforceHTTPS("app.example.com")(next)

	req := httptest.NewRequest(http.MethodGet, "https://app.example.com/dashboard", nil)
	req.Host = "app.example.com"
	req.Header.Set("X-Forwarded-Proto", "https")
	rec := httptest.NewRecorder()

	h.ServeHTTP(rec, req)

	if !called {
		t.Fatal("next handler was not called")
	}
	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
}
