package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestSPAHandler_PathTraversal(t *testing.T) {
	secretContent := "SECRET DATA"
	indexContent := `<html></html>`

	testFS := fstest.MapFS{
		"dist/index.html":  &fstest.MapFile{Data: []byte(indexContent)},
		"dist/favicon.svg": &fstest.MapFile{Data: []byte("<svg/>")},
		"secret.txt":       &fstest.MapFile{Data: []byte(secretContent)},
	}

	h := NewSPAHandler(testFS)

	traversalPaths := []string{
		"/../secret.txt",
		"/../../etc/passwd",
		"/../../../etc/shadow",
		"/..%2fsecret.txt",
		"/%2e%2e/secret.txt",
		"/dist/../secret.txt",
	}

	for _, path := range traversalPaths {
		t.Run(path, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, path, nil)
			rec := httptest.NewRecorder()

			h(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Errorf("status = %d, want %d for path %s", rec.Code, http.StatusBadRequest, path)
			}

			body := rec.Body.String()
			if strings.Contains(body, secretContent) {
				t.Errorf("path traversal succeeded for %s: response contains secret data", path)
			}
		})
	}
}

func TestSPAHandler_XSSInPath(t *testing.T) {
	indexContent := `<html></html>`
	testFS := fstest.MapFS{
		"dist/index.html": &fstest.MapFile{Data: []byte(indexContent)},
	}

	h := NewSPAHandler(testFS)

	// URL-encoded XSS payloads (as they'd arrive after HTTP parsing)
	xssPaths := []string{
		"/%3Cscript%3Ealert(1)%3C/script%3E",
		"/%3Csvg/onload=alert(1)%3E",
		"/test%22%3E%3Cimg%20src=x%3E",
	}

	for _, urlPath := range xssPaths {
		t.Run(urlPath, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, urlPath, nil)
			rec := httptest.NewRecorder()

			h(rec, req)

			body := rec.Body.String()
			// The response should be index.html (SPA fallback), not reflecting the XSS payload
			if strings.Contains(body, "<script>") || strings.Contains(body, "onerror=") || strings.Contains(body, "onload=") {
				t.Errorf("XSS payload reflected in response for path %s", urlPath)
			}
		})
	}
}

func TestHealthHandler_NoSensitiveInfo(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
	rec := httptest.NewRecorder()

	Health(rec, req)

	body := rec.Body.String()

	sensitivePatterns := []string{
		"hostname",
		"go version",
		"GOPATH",
		"internal",
		"/Users/",
		"/home/",
		"password",
		"secret",
	}

	for _, pattern := range sensitivePatterns {
		if strings.Contains(strings.ToLower(body), pattern) {
			t.Errorf("health response contains sensitive info: %q", pattern)
		}
	}
}

func TestTemplateHandler_ErrorNoInternalDetails(t *testing.T) {
	h := NewTemplateHandler(nil)
	req := httptest.NewRequest(http.MethodGet, "/api/template", nil)
	rec := httptest.NewRecorder()

	h(rec, req)

	body := rec.Body.String()

	// Error response should not contain file paths or stack traces
	sensitivePatterns := []string{
		"embed.go",
		"main.go",
		"/Users/",
		"/home/",
		"goroutine",
		"runtime",
	}

	for _, pattern := range sensitivePatterns {
		if strings.Contains(body, pattern) {
			t.Errorf("error response leaks internal details: %q found in body", pattern)
		}
	}

	// Should contain generic error message
	if !strings.Contains(body, "template_load_failed") {
		t.Error("error response missing expected error code")
	}
}
