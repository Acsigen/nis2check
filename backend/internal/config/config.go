package config

import "os"

type Config struct {
	Port        string
	Environment string
}

func Load() Config {
	cfg := Config{
		Port:        "8080",
		Environment: "production",
	}

	if p := os.Getenv("PORT"); p != "" {
		cfg.Port = p
	}
	if e := os.Getenv("ENV"); e != "" {
		cfg.Environment = e
	}

	return cfg
}

func (c Config) IsDev() bool {
	return c.Environment == "development"
}
