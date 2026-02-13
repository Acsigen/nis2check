package handler

import (
	"log/slog"
	"net/http"
)

// NewTemplateHandler returns a handler that serves the embedded audit template JSON.
// The templateData is the raw bytes from the embedded audit.json file.
// NOTE: Template data is validated at startup in main.go (Finding #4).
func NewTemplateHandler(templateData []byte) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if len(templateData) == 0 {
			slog.Error("template data is empty")
			http.Error(w, `{"error":"template_load_failed","message":"Failed to load audit template"}`, http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "public, max-age=3600")

		if _, err := w.Write(templateData); err != nil {
			slog.Error("failed to write template response", "error", err)
		}
	}
}
