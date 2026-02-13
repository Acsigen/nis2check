package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestHealth(t *testing.T) {
	tests := []struct {
		name           string
		wantStatus     int
		wantJSON       map[string]string
		wantHeaders    map[string]string
	}{
		{
			name:       "returns 200 with health status",
			wantStatus: http.StatusOK,
			wantJSON: map[string]string{
				"status":  "ok",
				"version": "1.0.0",
			},
			wantHeaders: map[string]string{
				"Content-Type":  "application/json; charset=utf-8",
				"Cache-Control": "no-store",
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/api/health", nil)
			rec := httptest.NewRecorder()

			Health(rec, req)

			if rec.Code != tt.wantStatus {
				t.Errorf("status = %d, want %d", rec.Code, tt.wantStatus)
			}

			for key, want := range tt.wantHeaders {
				got := rec.Header().Get(key)
				if got != want {
					t.Errorf("header %s = %q, want %q", key, got, want)
				}
			}

			var resp map[string]string
			if err := json.Unmarshal(rec.Body.Bytes(), &resp); err != nil {
				t.Fatalf("failed to decode response: %v", err)
			}

			for key, want := range tt.wantJSON {
				got, ok := resp[key]
				if !ok {
					t.Errorf("response missing key %q", key)
					continue
				}
				if got != want {
					t.Errorf("response[%q] = %q, want %q", key, got, want)
				}
			}

			if _, ok := resp["timestamp"]; !ok {
				t.Error("response missing timestamp field")
			}
		})
	}
}
