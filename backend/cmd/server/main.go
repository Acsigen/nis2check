package main

import (
	"context"
	"io/fs"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	nis2check "nis2check"
	"nis2check/internal/config"
	"nis2check/internal/handler"
	"nis2check/internal/middleware"
	"nis2check/internal/validation"
)

func main() {
	cfg := config.Load()
	if err := cfg.Validate(); err != nil {
		slog.Error("invalid configuration", "error", err)
		os.Exit(1)
	}

	slog.Info("starting server",
		"port", cfg.Port,
		"environment", cfg.Environment,
	)

	// Validate template data at startup (Finding #4)
	if err := validation.ValidateTemplate(nis2check.TemplateData); err != nil {
		slog.Error("template validation failed", "error", err)
		os.Exit(1)
	}
	slog.Info("template validation passed")

	mux := buildRouter(cfg)

	// Finding #10: Rate limiter - 20 requests/sec burst, refill 1 token per 50ms (20 req/sec sustained)
	rateLimiter := middleware.NewRateLimiter(20, 50*time.Millisecond)
	defer rateLimiter.Stop()

	// Apply middleware stack: Logging -> RateLimit -> Security -> HTTPS -> CORS -> Router
	var h http.Handler = mux
	if cfg.IsDev() {
		h = middleware.CORS("http://localhost:5173")(h)
	}
	// Add HTTPS enforcement in production (Finding #3)
	if cfg.IsProd() {
		h = middleware.EnforceHTTPS(cfg.AllowedHost)(h)
	}
	h = middleware.Security(cfg.IsProd())(h)
	h = rateLimiter.Middleware(h)
	h = middleware.Logging(h)

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           h,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		WriteTimeout:      60 * time.Second,
		IdleTimeout:       120 * time.Second,
		MaxHeaderBytes:    1 << 20, // 1 MB
	}

	// Graceful shutdown
	done := make(chan os.Signal, 1)
	signal.Notify(done, os.Interrupt, syscall.SIGTERM)

	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			slog.Error("server failed", "error", err)
			os.Exit(1)
		}
	}()

	slog.Info("server ready", "addr", "http://localhost:"+cfg.Port)

	<-done
	slog.Info("shutting down server")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		slog.Error("server shutdown failed", "error", err)
		os.Exit(1)
	}

	slog.Info("server stopped")
}

func buildRouter(cfg config.Config) *http.ServeMux {
	mux := http.NewServeMux()

	// API routes (matched first due to specificity)
	mux.HandleFunc("GET /api/health", handler.Health)
	mux.HandleFunc("GET /api/template", handler.NewTemplateHandler(nis2check.TemplateData))

	// Static assets with content-hash filenames (immutable caching)
	assetsFS, err := fs.Sub(nis2check.StaticFiles, "dist/assets")
	if err != nil {
		slog.Warn("no assets directory in embedded files", "error", err)
	} else {
		assetHandler := http.StripPrefix("/assets/", http.FileServerFS(assetsFS))
		mux.Handle("GET /assets/", cacheImmutable(assetHandler))
	}

	// SPA fallback (catch-all for client-side routing)
	mux.HandleFunc("GET /", handler.NewSPAHandler(nis2check.StaticFiles))

	return mux
}

// cacheImmutable wraps a handler to set immutable cache headers for hashed assets.
func cacheImmutable(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
		next.ServeHTTP(w, r)
	})
}
