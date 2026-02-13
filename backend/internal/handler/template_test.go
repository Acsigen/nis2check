package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestNewTemplateHandler(t *testing.T) {
	validJSON := []byte(`[{"section_title":"Test","subsections":[]}]`)

	tests := []struct {
		name         string
		templateData []byte
		wantStatus   int
		wantHeaders  map[string]string
		wantValidJSON bool
	}{
		{
			name:         "serves template data",
			templateData: validJSON,
			wantStatus:   http.StatusOK,
			wantHeaders: map[string]string{
				"Content-Type":  "application/json; charset=utf-8",
				"Cache-Control": "public, max-age=3600",
			},
			wantValidJSON: true,
		},
		{
			name:         "returns 500 for empty template",
			templateData: []byte{},
			wantStatus:   http.StatusInternalServerError,
		},
		{
			name:         "returns 500 for nil template",
			templateData: nil,
			wantStatus:   http.StatusInternalServerError,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			h := NewTemplateHandler(tt.templateData)
			req := httptest.NewRequest(http.MethodGet, "/api/template", nil)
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

			if tt.wantValidJSON {
				if !json.Valid(rec.Body.Bytes()) {
					t.Error("response body is not valid JSON")
				}
			}
		})
	}
}

func TestTemplateHandler_ResponseMatchesInput(t *testing.T) {
	input := []byte(`[{"section_title":"Cerințe Organizaționale","subsections":[{"subsection_title":"Managementul Riscului","tasks":[{"title":"Test Task","description":"Test Description"}]}]}]`)

	h := NewTemplateHandler(input)
	req := httptest.NewRequest(http.MethodGet, "/api/template", nil)
	rec := httptest.NewRecorder()

	h(rec, req)

	got := rec.Body.Bytes()
	if string(got) != string(input) {
		t.Errorf("response body does not match input template")
	}
}
