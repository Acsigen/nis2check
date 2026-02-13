package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestNewSPAHandler(t *testing.T) {
	indexContent := `<!DOCTYPE html><html><head><title>NIS2CHECK</title></head><body></body></html>`
	faviconContent := `<svg xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32"/></svg>`

	validFS := fstest.MapFS{
		"dist/index.html":  &fstest.MapFile{Data: []byte(indexContent)},
		"dist/favicon.svg": &fstest.MapFile{Data: []byte(faviconContent)},
	}

	emptyFS := fstest.MapFS{}

	tests := []struct {
		name        string
		fs          fstest.MapFS
		path        string
		wantStatus  int
		wantHeaders map[string]string
		wantBody    string
	}{
		{
			name:       "serves index.html for root",
			fs:         validFS,
			path:       "/",
			wantStatus: http.StatusOK,
			wantHeaders: map[string]string{
				"Content-Type":  "text/html; charset=utf-8",
				"Cache-Control": "no-cache",
			},
			wantBody: indexContent,
		},
		{
			name:       "serves index.html for /dashboard",
			fs:         validFS,
			path:       "/dashboard",
			wantStatus: http.StatusOK,
			wantBody:   indexContent,
		},
		{
			name:       "serves index.html for /list",
			fs:         validFS,
			path:       "/list",
			wantStatus: http.StatusOK,
			wantBody:   indexContent,
		},
		{
			name:       "serves index.html for /kanban",
			fs:         validFS,
			path:       "/kanban",
			wantStatus: http.StatusOK,
			wantBody:   indexContent,
		},
		{
			name:       "serves actual file when it exists (favicon.svg)",
			fs:         validFS,
			path:       "/favicon.svg",
			wantStatus: http.StatusOK,
			wantBody:   faviconContent,
		},
		{
			name:       "returns 500 when index.html missing",
			fs:         emptyFS,
			path:       "/",
			wantStatus: http.StatusInternalServerError,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := NewSPAHandler(tt.fs)
			req := httptest.NewRequest(http.MethodGet, tt.path, nil)
			rec := httptest.NewRecorder()

			h(rec, req)

			if rec.Code != tt.wantStatus {
				t.Errorf("status = %d, want %d", rec.Code, tt.wantStatus)
			}

			for key, want := range tt.wantHeaders {
				got := rec.Header().Get(key)
				if got != want {
					t.Errorf("header %s = %q, want %q", key, got, want)
				}
			}

			if tt.wantBody != "" {
				got := strings.TrimSpace(rec.Body.String())
				if got != tt.wantBody {
					t.Errorf("body = %q, want %q", got, tt.wantBody)
				}
			}
		})
	}
}

func TestNewSPAHandler_RejectsInvalidPaths(t *testing.T) {
	testFS := fstest.MapFS{
		"dist/index.html":  &fstest.MapFile{Data: []byte("<html></html>")},
		"dist/favicon.svg": &fstest.MapFile{Data: []byte("<svg/>")},
	}
	h := NewSPAHandler(testFS)

	invalidPaths := []string{
		"/../secret.txt",
		"/%2e%2e/secret.txt",
		"/%252e%252e%252fsecret.txt",
		"/\\windows\\path",
		"/C:/Windows/system.ini",
	}

	for _, p := range invalidPaths {
		t.Run(p, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, p, nil)
			rec := httptest.NewRecorder()

			h(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
			}
		})
	}
}
