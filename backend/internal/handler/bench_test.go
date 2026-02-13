package handler

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"testing/fstest"
)

func BenchmarkHealth(b *testing.B) {
	req := httptest.NewRequest(http.MethodGet, "/api/health", nil)

	b.ReportAllocs()
	b.ResetTimer()
	for b.Loop() {
		rec := httptest.NewRecorder()
		Health(rec, req)
	}
}

func BenchmarkTemplateHandler(b *testing.B) {
	// Simulate a realistic audit.json (~30KB)
	templateData := make([]byte, 30*1024)
	for i := range templateData {
		templateData[i] = 'x'
	}
	h := NewTemplateHandler(templateData)
	req := httptest.NewRequest(http.MethodGet, "/api/template", nil)

	b.ReportAllocs()
	b.ResetTimer()
	for b.Loop() {
		rec := httptest.NewRecorder()
		h(rec, req)
	}
}

func BenchmarkSPAHandler_IndexFallback(b *testing.B) {
	indexContent := `<!DOCTYPE html><html><head><title>NIS2CHECK</title></head><body></body></html>`
	testFS := fstest.MapFS{
		"dist/index.html": &fstest.MapFile{Data: []byte(indexContent)},
	}
	h := NewSPAHandler(testFS)
	req := httptest.NewRequest(http.MethodGet, "/dashboard", nil)

	b.ReportAllocs()
	b.ResetTimer()
	for b.Loop() {
		rec := httptest.NewRecorder()
		h(rec, req)
	}
}

func BenchmarkSPAHandler_StaticFile(b *testing.B) {
	testFS := fstest.MapFS{
		"dist/index.html":  &fstest.MapFile{Data: []byte("<html></html>")},
		"dist/favicon.svg": &fstest.MapFile{Data: []byte("<svg/>")},
	}
	h := NewSPAHandler(testFS)
	req := httptest.NewRequest(http.MethodGet, "/favicon.svg", nil)

	b.ReportAllocs()
	b.ResetTimer()
	for b.Loop() {
		rec := httptest.NewRecorder()
		h(rec, req)
	}
}
