# Development Guide

## Prerequisites

- Go 1.24+
- Node.js 20+
- Docker and Docker Compose (for production-like testing)

## Local Development

### Backend

```bash
cd backend

# Copy frontend build and audit data (required for go:embed)
mkdir -p dist data
cp -r ../frontend/dist/* ./dist/ 2>/dev/null || echo "No frontend build yet"
cp ../nis2-data/audit.json ./data/audit.json

# Run in development mode (enables CORS for Vite dev server)
ENV=development go run ./cmd/server
```

The backend serves on http://localhost:8080.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite dev server runs on http://localhost:5173 with hot module replacement. API requests to `/api/*` are proxied to the Go backend on :8080 (configured in `vite.config.js`).

### Full Stack (Docker)

```bash
docker compose up --build
# Access at http://localhost:8080
```

## Testing

### Backend tests

```bash
cd backend

# Run all tests
go test ./...

# Run with race detector
go test -race ./...

# Run benchmarks
go test -bench=. -benchmem ./internal/handler/
go test -run=^$ -bench=. -benchmem ./internal/middleware/ 2>/dev/null

# Run with coverage
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

### Frontend tests

```bash
cd frontend

# Run unit tests
npm test

# Run with coverage
npm run test -- --coverage
```

### Security checks

```bash
# Go vulnerability check
cd backend && govulncheck ./...

# npm audit
cd frontend && npm audit
```

## Project Structure

### Backend (`backend/`)

```
cmd/server/main.go          Entry point, router, middleware chain, graceful shutdown
internal/
  handler/
    health.go                GET /api/health — JSON health check
    template.go              GET /api/template — serves embedded audit.json
    spa.go                   GET /* — SPA fallback (tries static file, then index.html)
  middleware/
    security.go              CSP, X-Frame-Options, X-Content-Type-Options, etc.
    logging.go               Structured request logging (slog)
    cors.go                  CORS headers (dev mode only)
  config/
    config.go                PORT and ENV from environment variables
embed.go                     go:embed directives for dist/ and data/audit.json
```

Key design decisions:
- **Zero dependencies** — stdlib only (`net/http`, `log/slog`, `embed`, `io/fs`)
- **Go 1.22+ ServeMux** — method-based routing (`"GET /api/health"`)
- **Compile-time embedding** — frontend assets and audit.json embedded in binary
- **Single binary** — entire app (server + frontend + data) in one executable

### Frontend (`frontend/`)

```
src/
  App.svelte                 Root component with client-side router
  main.js                    Entry point
  app.css                    Global styles, CSS custom properties
  lib/
    components/              Svelte components organized by feature
      layout/                AppShell, Header, Navigation, MobileDrawer
      landing/               LandingPage
      dashboard/             DashboardPage, MetricCard, charts
      list/                  ListPage, SectionGroup, TaskRow
      kanban/                KanbanPage, KanbanColumn, KanbanCard
      task/                  TaskDetail modal
      common/                Button, Modal, SearchBar, FilterBar, etc.
    stores/                  Svelte 5 runes ($state, $derived, $effect)
      tasks.svelte.js        Task state and computed metrics
      sections.svelte.js     Sections and subsections
      filters.svelte.js      Active filters (synced to sessionStorage)
      ui.svelte.js           UI state (modals, mobile menu)
      init.svelte.js         Initialization and template loading
    repository/
      storage.js             localStorage adapter (swappable for future DB)
      keys.js                Storage key constants
    services/
      template.js            Fetch /api/template, enrich with UUIDs
      search.js              Client-side search (tokenize, score, rank)
      importExport.js        JSON export/import with validation
      validation.js          Schema validation for imports
    utils/                   UUID generation, date formatting, debounce
    constants/               Status enum, Romanian i18n strings
```

Key design decisions:
- **Svelte 5 runes** — `$state`, `$derived`, `$effect` for reactive state
- **Custom client-side router** — 4 routes, no routing library needed
- **Repository pattern** — localStorage behind an abstraction for future DB migration
- **Chart.js** — bar and doughnut charts only, tree-shaken
- **Native HTML5 DnD** — no drag-and-drop library

## Adding a New Feature

### New API endpoint

1. Create handler in `backend/internal/handler/newhandler.go`
2. Register route in `backend/cmd/server/main.go` `buildRouter()`
3. Add tests in `backend/internal/handler/newhandler_test.go`
4. Run `go test ./...`

### New frontend view

1. Create component in `frontend/src/lib/components/yourfeature/`
2. Add route case in `frontend/src/App.svelte` router
3. Add navigation link in `frontend/src/lib/components/layout/Navigation.svelte`
4. Add tests in `frontend/tests/`

## Code Style

### Go
- `gofmt` for formatting (automatic)
- `go vet` for static analysis
- Table-driven tests
- Error wrapping with `fmt.Errorf("context: %w", err)`

### Frontend
- Svelte component conventions (PascalCase filenames)
- CSS scoped to components by default
- Romanian for all user-facing strings (see `constants/i18n.js`)

## Build Pipeline

```
1. npm run build          → frontend/dist/ (JS, CSS, HTML)
2. cp dist/ → backend/    → backend/dist/ (for go:embed)
3. go build               → single binary with embedded assets
4. docker build           → minimal Alpine image (~13 MB)
```

The Dockerfile automates steps 1-4 via multi-stage build.
