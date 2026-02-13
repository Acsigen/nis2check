package config

import (
	"errors"
	"log/slog"
	"os"
	"strconv"
)

type Config struct {
	Port        string
	Environment string
	AllowedHost string
}

func Load() Config {
	cfg := Config{
		Port:        "8080",
		Environment: "production",
	}

	if p := os.Getenv("PORT"); p != "" {
		// Validate PORT is numeric and within valid range (1024-65535) - Finding #12
		if port, err := strconv.Atoi(p); err == nil && port >= 1024 && port <= 65535 {
			cfg.Port = p
		} else {
			slog.Warn("invalid PORT environment variable, using default 8080", "port", p)
		}
	}
	if e := os.Getenv("ENV"); e != "" {
		cfg.Environment = e
	}

	cfg.AllowedHost = os.Getenv("ALLOWED_HOST")

	return cfg
}

func (c Config) IsDev() bool {
	return c.Environment == "development"
}

func (c Config) IsProd() bool {
	return c.Environment == "production"
}

func (c Config) Validate() error {
	if c.IsProd() && c.AllowedHost == "" {
		return errors.New("ALLOWED_HOST must be set in production")
	}
	return nil
}
