package config

import (
	"os"
	"testing"
)

func TestLoad_Defaults(t *testing.T) {
	// Clear env to test defaults
	os.Unsetenv("PORT")
	os.Unsetenv("ENV")
	os.Unsetenv("ALLOWED_HOST")

	cfg := Load()

	if cfg.Port != "8080" {
		t.Errorf("Port = %q, want %q", cfg.Port, "8080")
	}
	if cfg.Environment != "production" {
		t.Errorf("Environment = %q, want %q", cfg.Environment, "production")
	}
	if cfg.AllowedHost != "" {
		t.Errorf("AllowedHost = %q, want empty", cfg.AllowedHost)
	}
}

func TestLoad_FromEnv(t *testing.T) {
	os.Setenv("PORT", "3000")
	os.Setenv("ENV", "development")
	os.Setenv("ALLOWED_HOST", "localhost:3000")
	defer func() {
		os.Unsetenv("PORT")
		os.Unsetenv("ENV")
		os.Unsetenv("ALLOWED_HOST")
	}()

	cfg := Load()

	if cfg.Port != "3000" {
		t.Errorf("Port = %q, want %q", cfg.Port, "3000")
	}
	if cfg.Environment != "development" {
		t.Errorf("Environment = %q, want %q", cfg.Environment, "development")
	}
	if cfg.AllowedHost != "localhost:3000" {
		t.Errorf("AllowedHost = %q, want %q", cfg.AllowedHost, "localhost:3000")
	}
}

func TestConfig_IsDev(t *testing.T) {
	tests := []struct {
		env  string
		want bool
	}{
		{"development", true},
		{"production", false},
		{"staging", false},
		{"", false},
	}

	for _, tt := range tests {
		t.Run(tt.env, func(t *testing.T) {
			cfg := Config{Environment: tt.env}
			if got := cfg.IsDev(); got != tt.want {
				t.Errorf("IsDev() = %v for env %q, want %v", got, tt.env, tt.want)
			}
		})
	}
}

func TestConfig_Validate(t *testing.T) {
	tests := []struct {
		name    string
		cfg     Config
		wantErr bool
	}{
		{
			name: "production requires allowed host",
			cfg: Config{
				Environment: "production",
				AllowedHost: "",
			},
			wantErr: true,
		},
		{
			name: "production with allowed host is valid",
			cfg: Config{
				Environment: "production",
				AllowedHost: "nis2check.example.com",
			},
			wantErr: false,
		},
		{
			name: "development does not require allowed host",
			cfg: Config{
				Environment: "development",
				AllowedHost: "",
			},
			wantErr: false,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.cfg.Validate()
			if (err != nil) != tt.wantErr {
				t.Fatalf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}
