# NIS2CHECK

Audit management platform for NIS2 compliance in Romanian organizations. Single-user web application that runs as a single Docker container.

## Features

- Pre-defined NIS2 audit task template (Romanian)
- Three task views: Dashboard, List, Kanban
- Drag-and-drop task status management
- Search and filter across all tasks
- Import/Export audit data as JSON
- Charts for progress visualization (Chart.js)
- Responsive design (mobile, tablet, desktop)
- All data stored in browser localStorage

## Tech Stack

| Component | Technology |
|-----------|------------|
| Backend | Go 1.24 (stdlib only, zero dependencies) |
| Frontend | Svelte 5, Vite, Chart.js |
| Deployment | Docker, Docker Compose |
| Storage | Browser localStorage |
| Reverse Proxy | Traefik (TLS termination) |

## Quick Start

### Docker (recommended)

```bash
docker compose up --build
```

Open http://localhost:8080 in your browser.

### Local Development

**Prerequisites:** Go 1.24+, Node.js 20+

Terminal 1 — backend:

```bash
cd backend
# Copy assets for embedding (first time only)
cp -r ../frontend/dist ./dist/
cp ../nis2-data/audit.json ./data/audit.json
ENV=development go run ./cmd/server
```

Terminal 2 — frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 (Vite proxies `/api` to the Go backend on :8080).

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | Server listen port |
| `ENV` | `production` | Set to `development` for CORS support |
| `ALLOWED_HOST` | _(required in production)_ | Canonical host used for HTTPS redirect validation |
| `SONARQUBE_TOKEN` | _(none)_ | Token used by `./mcp.sh` for SonarQube scans (must come from env/secret manager) |

## Security Tooling

- Pre-commit secret scan config is provided in `.pre-commit-config.yaml` (gitleaks hook).
- CI secret scan workflow is provided in `.github/workflows/secret-scan.yml`.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check (JSON) |
| GET | `/api/template` | NIS2 audit template (JSON) |
| GET | `/assets/*` | Static assets (JS, CSS) |
| GET | `/*` | SPA fallback (index.html) |

## Project Structure

```
nis2check/
  backend/
    cmd/server/main.go       # Entry point
    internal/
      handler/                # HTTP handlers
      middleware/              # Security, logging, CORS
      config/                 # Environment config
    embed.go                  # go:embed directives
  frontend/
    src/
      lib/
        components/           # Svelte components
        stores/               # Reactive state (Svelte 5 runes)
        services/             # Business logic
        repository/           # localStorage adapter
        constants/            # Status enums, i18n strings
        utils/                # UUID, date, debounce
    static/                   # Fonts, favicon
  nis2-data/
    audit.json                # NIS2 audit template (source of truth)
  Dockerfile                  # Multi-stage build
  docker-compose.yml          # Single-service deployment
```

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md) — Raspberry Pi + Traefik deployment
- [DEVELOPMENT.md](DEVELOPMENT.md) — Local development setup
- [SECURITY.md](SECURITY.md) — Security audit and findings
- [ARCHITECTURE.md](ARCHITECTURE.md) — System architecture
- [SPEC.md](SPEC.md) — Technical specification

## Browser Support

- Chrome/Edge 120+
- Firefox 120+
- Safari 17+

## License

Proprietary. All rights reserved.
