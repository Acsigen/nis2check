# NIS2CHECK Architecture Document

**Version:** 1.0
**Date:** 2026-02-13
**Status:** Approved for Implementation

---

## 1. System Overview

### 1.1 What This System Is

NIS2CHECK is a single-user web application for tracking NIS2 compliance audit tasks for Romanian organizations. It runs as a single Docker container serving a Go backend that hosts a Svelte 5 SPA. All user data lives in the browser's localStorage. The backend is intentionally minimal -- it serves static files and one JSON template endpoint.

### 1.2 High-Level Architecture

```
+---------------------------------------------------------------------+
|  Browser (Single User)                                               |
|                                                                      |
|  +---------------------------------------------------------------+  |
|  |  Svelte 5 SPA                                                 |  |
|  |                                                                |  |
|  |  +------------+  +----------+  +---------+  +--------------+  |  |
|  |  | Landing    |  | Dashboard|  | List    |  | Kanban       |  |  |
|  |  | Page       |  | View     |  | View    |  | View         |  |  |
|  |  +------------+  +----------+  +---------+  +--------------+  |  |
|  |        |              |             |              |           |  |
|  |  +------------------------------------------------------------+  |
|  |  |  Svelte Stores (In-Memory Reactive State)                  |  |
|  |  +------------------------------------------------------------+  |
|  |        |                                                      |  |
|  |  +------------------------------------------------------------+  |
|  |  |  Storage Repository Layer                                  |  |
|  |  |  (localStorage adapter, swappable for future DB client)    |  |
|  |  +------------------------------------------------------------+  |
|  |        |                                                      |  |
|  +--------|----------------------------------------------------- +  |
|           |                                                          |
|  +--------v---------+                                                |
|  |  localStorage    |                                                |
|  |  (5-10 MB limit) |                                                |
|  +------------------+                                                |
+---------------------------------------------------------------------+
          |
          | HTTP (fetch /api/template on first init only)
          |
+---------------------------------------------------------------------+
|  Docker Container                                                    |
|                                                                      |
|  +---------------------------------------------------------------+  |
|  |  Go HTTP Server (:8080)                                       |  |
|  |                                                                |  |
|  |  Middleware Stack:                                             |  |
|  |  [Logging] -> [Security Headers] -> [CORS] -> [Router]       |  |
|  |                                                                |  |
|  |  Routes:                                                      |  |
|  |    GET /api/health      -> Health check handler               |  |
|  |    GET /api/template    -> Serves embedded audit.json         |  |
|  |    GET /assets/*        -> Static assets (JS, CSS, fonts)     |  |
|  |    GET /*               -> SPA fallback (index.html)          |  |
|  |                                                                |  |
|  |  Embedded at compile time:                                    |  |
|  |    - Svelte build output (dist/)                              |  |
|  |    - audit.json template                                      |  |
|  +---------------------------------------------------------------+  |
+---------------------------------------------------------------------+
```

### 1.3 Data Flow Summary

**First Visit (Initialization):**
```
Browser -> GET / -> Go serves index.html
Browser -> GET /assets/* -> Go serves JS/CSS bundles
SPA boots -> checks localStorage for nis2check_initialized
Not found -> GET /api/template -> Go returns audit.json
SPA generates UUIDs, enriches tasks, writes to localStorage
SPA sets nis2check_initialized = true
SPA redirects to /dashboard
```

**Subsequent Visits (Normal Operation):**
```
Browser -> GET / -> Go serves index.html
SPA boots -> checks localStorage for nis2check_initialized
Found -> reads all data from localStorage into Svelte stores
SPA renders Dashboard
All task updates happen in-memory (stores) and sync to localStorage
No further backend requests needed
```

### 1.4 Key Architectural Principle

The backend is a static file server with one data endpoint. All business logic, state management, search, filtering, and data persistence live in the frontend. This is deliberate -- it keeps the MVP simple and deployable as a single container with zero infrastructure dependencies. The storage layer abstraction in the frontend preserves the option to move to a server-side database later.

---

## 2. Technology Decisions

### 2.1 Go 1.26 (Backend)

**Why it fits:**
- Single binary deployment. No runtime dependencies. The entire application (server + embedded frontend assets + template data) compiles into one executable.
- Go's `embed` package (since Go 1.16) eliminates the need for a separate file-serving layer. The Svelte build output and audit.json are embedded at compile time.
- Go's `net/http` standard library is production-grade for this workload. No third-party router needed for four routes.
- Memory footprint is negligible for a static file server (~10-20 MB RSS).

**What we rejected:**
- gorilla/mux or chi router: Four routes do not justify a dependency. The standard library `http.ServeMux` (enhanced in Go 1.22+ with method and path patterns) is sufficient.
- Any ORM or database driver: Not needed for MVP. No server-side persistence.

### 2.2 Svelte 5.50.3 (Frontend)

**Why it fits:**
- Svelte 5's runes (`$state`, `$derived`, `$effect`) provide fine-grained reactivity that maps naturally to the task state management needs. When a task status changes, only the affected components re-render.
- Compiles to vanilla JavaScript with no runtime framework overhead. Bundle sizes are small (typically 30-50 KB gzipped for an app this size), which directly supports the <2s initial load requirement.
- Built-in store mechanism handles the localStorage sync pattern cleanly.
- SvelteKit is NOT used. The app is a plain Svelte 5 SPA built with Vite. SvelteKit adds server-side rendering, file-based routing, and adapters that are unnecessary complexity for an app served from a Go binary with four routes. A lightweight client-side router (svelte-spa-router or a minimal custom implementation) handles the five views.

**What we rejected:**
- SvelteKit: Adds SSR, adapters, form actions, and server endpoints. All unnecessary when Go is the server and all data is in localStorage. The spec's directory structure suggests SvelteKit routes, but the architecture simplifies this to a plain Svelte + Vite setup. The Go server handles the SPA fallback.
- React/Vue: Larger bundle size, more boilerplate, no clear advantage for this scale of application.

### 2.3 localStorage (Storage)

**Why it fits:**
- The expected dataset is ~112 KB (200 tasks at ~500 bytes each, plus sections and metadata). Browser localStorage limits are 5-10 MB. We are using roughly 1-2% of capacity.
- Zero infrastructure cost. No database server, no connection pooling, no migrations.
- Read/write performance is sub-millisecond for this data volume, well within the <50ms read and <100ms write requirements.
- The single-user model eliminates concurrency concerns.

**Risk acknowledged:** Data lives only in the browser. Users must use Export to create backups. This is acceptable for a pilot.

### 2.4 Docker (Deployment)

**Why it fits:**
- Single container. docker-compose up starts the entire application. No orchestration needed.
- Multi-stage build produces a minimal image (~15 MB with Alpine + Go binary).
- Reproducible builds across development and production environments.

**What we rejected:**
- Kubernetes: Extreme overkill for a single-container, single-user app.
- Docker Compose multi-service setup: No database, no Redis, no separate frontend container. One service is all we need.

---

## 3. Backend Architecture (Go)

### 3.1 Project Structure

```
backend/
  cmd/
    server/
      main.go                 # Entry point: config, router setup, server start
  internal/
    handler/
      spa.go                  # SPA fallback handler (serves index.html)
      template.go             # GET /api/template handler
      health.go               # GET /api/health handler
    middleware/
      security.go             # CSP, X-Frame-Options, X-Content-Type-Options
      logging.go              # Request logging (method, path, status, duration)
      cors.go                 # CORS headers (restrictive for production)
    config/
      config.go               # Port, environment from env vars
  embed.go                    # go:embed directives for dist/ and audit.json
  go.mod
  go.sum
```

The `internal/` package prevents external import. Each handler is a single file with a single exported function. No interfaces, no dependency injection, no handler factories -- just functions.

### 3.2 Embedding Strategy

```go
// embed.go
package backend

import "embed"

//go:embed dist/*
var StaticFiles embed.FS

//go:embed data/audit.json
var TemplateData []byte
```

The Svelte build output (`dist/`) and the audit template (`data/audit.json`) are embedded at compile time. This means the final binary is fully self-contained -- no external file paths, no volume mounts needed for the application to function.

### 3.3 Router Design

Go 1.22+ `http.ServeMux` supports method-based routing and path patterns:

```go
mux := http.NewServeMux()

// API routes (explicit, matched first)
mux.HandleFunc("GET /api/health", handler.Health)
mux.HandleFunc("GET /api/template", handler.Template)

// Static assets with aggressive caching
mux.Handle("GET /assets/", http.StripPrefix("/assets/",
    http.FileServerFS(assetsSubFS)))

// SPA fallback (catch-all for client-side routing)
mux.HandleFunc("GET /", handler.SPA)
```

The SPA fallback handler serves `index.html` for any path that does not match `/api/*` or `/assets/*`. This allows the client-side router to handle `/dashboard`, `/list`, `/kanban` without 404s.

### 3.4 Middleware Stack

Applied in order (outermost first):

1. **Logging** -- Logs method, path, status code, response time. Uses `log/slog` structured logging (standard library since Go 1.21).
2. **Security Headers** -- Applied to every response:
   ```
   Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data:;
   X-Content-Type-Options: nosniff
   X-Frame-Options: DENY
   X-XSS-Protection: 0
   Referrer-Policy: strict-origin-when-cross-origin
   Permissions-Policy: camera=(), microphone=(), geolocation=()
   ```
3. **CORS** -- In production: restrict to same-origin only (no CORS headers needed when SPA and API share the same origin). In development: allow `http://localhost:5173` (Vite dev server).

### 3.5 Static Asset Caching Strategy

| Path Pattern | Cache-Control | Rationale |
|---|---|---|
| `/` (index.html) | `no-cache` | Must always get the latest SPA entry point |
| `/assets/*` | `public, max-age=31536000, immutable` | Vite adds content hashes to filenames; safe to cache forever |
| `/api/template` | `public, max-age=3600` | Template changes rarely; 1-hour cache is fine |
| `/api/health` | `no-store` | Real-time health status |

### 3.6 Template Endpoint

The `/api/template` handler reads from the embedded `TemplateData` byte slice. No file I/O at runtime. The response is the raw JSON from `audit.json` with appropriate headers. No transformation or UUID generation happens server-side -- that is the frontend's responsibility during initialization.

### 3.7 What the Backend Does NOT Do

- No task CRUD endpoints. All task state is in localStorage.
- No session management. No cookies. No authentication.
- No WebSocket connections.
- No database connections.
- No background workers.

---

## 4. Frontend Architecture (Svelte 5)

### 4.1 Project Structure

```
frontend/
  src/
    App.svelte                    # Root component, router mount point
    main.js                       # Entry point, mounts App
    app.css                       # Global styles, CSS custom properties

    lib/
      components/
        layout/
          AppShell.svelte         # Header + navigation + main content slot
          Header.svelte           # Logo, nav links, search, settings menu
          Navigation.svelte       # Desktop nav bar / mobile drawer
          MobileDrawer.svelte     # Slide-out nav for mobile
        landing/
          LandingPage.svelte      # Welcome screen with "Incepe" button
        dashboard/
          DashboardPage.svelte    # Dashboard view orchestrator
          MetricCard.svelte       # Single metric display (total, done, %)
          ProgressBySection.svelte  # Horizontal bar chart per section
          StatusDistribution.svelte # Donut chart by status
          RecentActivity.svelte   # Last 5 completed tasks
        list/
          ListPage.svelte         # List view orchestrator
          SectionGroup.svelte     # Collapsible section with subsections
          SubsectionGroup.svelte  # Collapsible subsection with task rows
          TaskRow.svelte          # Single task row with inline status
        kanban/
          KanbanPage.svelte       # Kanban view orchestrator
          KanbanColumn.svelte     # Single status column
          KanbanCard.svelte       # Draggable task card
        task/
          TaskDetail.svelte       # Modal/panel for task editing
        common/
          Button.svelte           # Primary/Secondary/Tertiary variants
          Dropdown.svelte         # Select dropdown
          Modal.svelte            # Generic modal wrapper
          SearchBar.svelte        # Global search with results overlay
          FilterBar.svelte        # Section/subsection/status filters
          FilterChips.svelte      # Active filter display
          ConfirmDialog.svelte    # Destructive action confirmation
          ProgressBar.svelte      # Horizontal progress indicator
          StatusBadge.svelte      # Colored status label

      stores/
        tasks.svelte.js           # Task state, derived computations
        sections.svelte.js        # Sections and subsections state
        filters.svelte.js         # Active filter state (synced to sessionStorage)
        ui.svelte.js              # UI state (active modal, mobile menu open, etc.)
        init.svelte.js            # Initialization flag and template loading

      repository/
        storage.js                # Storage interface + localStorage implementation
        keys.js                   # localStorage key constants

      services/
        template.js               # Fetch /api/template, enrich with UUIDs/timestamps
        search.js                 # Search algorithm (tokenize, score, rank)
        importExport.js           # JSON export/import with validation
        validation.js             # Schema validation for import

      utils/
        uuid.js                   # UUID v4 generation (crypto.randomUUID)
        date.js                   # Date formatting for ro-RO locale
        debounce.js               # Debounce utility for search input

      constants/
        statuses.js               # Status enum and display labels
        i18n.js                   # Romanian UI strings (labels, messages, errors)

  static/
    fonts/                        # Noto Sans woff2 files (Regular, Medium, Bold)
    favicon.svg

  index.html                      # Vite HTML entry point
  vite.config.js                  # Vite configuration
  package.json
```

### 4.2 Component Hierarchy

```
App.svelte
  |-- (Router)
  |     |-- LandingPage.svelte  (route: /)
  |     |-- AppShell.svelte     (routes: /dashboard, /list, /kanban)
  |           |-- Header.svelte
  |           |     |-- Navigation.svelte
  |           |     |-- SearchBar.svelte
  |           |     |-- SettingsMenu (dropdown: Export, Import, Reset)
  |           |-- MobileDrawer.svelte (conditional, <768px)
  |           |-- <slot> (page content)
  |                 |-- DashboardPage.svelte
  |                 |     |-- MetricCard.svelte (x3)
  |                 |     |-- ProgressBySection.svelte
  |                 |     |-- StatusDistribution.svelte
  |                 |     |-- RecentActivity.svelte
  |                 |-- ListPage.svelte
  |                 |     |-- FilterBar.svelte
  |                 |     |-- FilterChips.svelte
  |                 |     |-- SectionGroup.svelte (xN)
  |                 |           |-- SubsectionGroup.svelte (xN)
  |                 |                 |-- TaskRow.svelte (xN)
  |                 |-- KanbanPage.svelte
  |                       |-- FilterBar.svelte
  |                       |-- FilterChips.svelte
  |                       |-- KanbanColumn.svelte (x4)
  |                             |-- KanbanCard.svelte (xN)
  |
  |-- TaskDetail.svelte (modal, rendered conditionally at App level)
  |-- ConfirmDialog.svelte (modal, rendered conditionally at App level)
```

### 4.3 State Management (Svelte 5 Runes)

Svelte 5 runes are the primary state management mechanism. The application has four state domains:

**Task Store (`stores/tasks.svelte.js`):**
```javascript
// Core state - source of truth, synced to localStorage
let tasks = $state(repository.loadTasks());

// Derived computations - recompute automatically when tasks change
let tasksByStatus = $derived({
  to_do: tasks.filter(t => t.status === 'to_do'),
  in_progress: tasks.filter(t => t.status === 'in_progress'),
  to_be_reviewed: tasks.filter(t => t.status === 'to_be_reviewed'),
  done: tasks.filter(t => t.status === 'done')
});

let stats = $derived({
  total: tasks.length,
  completed: tasks.filter(t => t.status === 'done').length,
  percentage: tasks.length > 0
    ? Math.round(tasks.filter(t => t.status === 'done').length / tasks.length * 100)
    : 0
});

// Effects - side effects when state changes
$effect(() => {
  repository.saveTasks(tasks);
});

// Actions - functions that mutate state
function updateTaskStatus(taskId, newStatus) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.status = newStatus;
    task.updated_at = new Date().toISOString();
    console.log(`Task ${taskId}: status changed to ${newStatus}`);
  }
}

function updateTaskNotes(taskId, notes) {
  const task = tasks.find(t => t.id === taskId);
  if (task) {
    task.notes = notes;
    task.updated_at = new Date().toISOString();
  }
}
```

The stores are exposed as module-level exports. Components import and use them directly. No context API or prop drilling for global state.

**Filter Store (`stores/filters.svelte.js`):**
```javascript
let sectionFilter = $state(null);       // null = all sections
let subsectionFilter = $state(null);    // null = all subsections
let statusFilter = $state(new Set());   // empty = all statuses shown

// Sync to sessionStorage for persistence across page refreshes
$effect(() => {
  sessionStorage.setItem('nis2check_filters', JSON.stringify({
    section: sectionFilter,
    subsection: subsectionFilter,
    statuses: [...statusFilter]
  }));
});
```

**UI Store (`stores/ui.svelte.js`):**
```javascript
let activeTaskId = $state(null);    // ID of task shown in detail modal
let mobileMenuOpen = $state(false);
let searchQuery = $state('');
```

### 4.4 Routing Approach

A minimal hash-based or history-based client-side router. Three approaches in order of preference:

**Option A (Recommended): Minimal custom router (~50 lines)**

The application has exactly four routes. A custom router using the History API and a reactive `$state` for the current path avoids any dependency:

```javascript
let currentPath = $state(window.location.pathname);

window.addEventListener('popstate', () => {
  currentPath = window.location.pathname;
});

function navigate(path) {
  window.history.pushState({}, '', path);
  currentPath = path;
}
```

In `App.svelte`:
```svelte
{#if currentPath === '/' && !isInitialized}
  <LandingPage />
{:else}
  <AppShell>
    {#if currentPath === '/dashboard' || currentPath === '/'}
      <DashboardPage />
    {:else if currentPath === '/list'}
      <ListPage />
    {:else if currentPath === '/kanban'}
      <KanbanPage />
    {:else}
      <DashboardPage />
    {/if}
  </AppShell>
{/if}
```

**Why not a routing library:** Four routes with no dynamic segments, no nested layouts, no route guards. A library adds nothing but bundle size.

### 4.5 localStorage Abstraction (Repository Pattern)

The storage layer is abstracted behind an interface-like module so that swapping localStorage for an HTTP client (future database backend) requires changing one file:

```
repository/
  storage.js    # Interface definition + localStorage implementation
  keys.js       # Key constants
```

**`repository/storage.js`:**
```javascript
// Key constants
const KEYS = {
  INITIALIZED: 'nis2check_initialized',
  VERSION: 'nis2check_version',
  TEMPLATE_VERSION: 'nis2check_template_version',
  SECTIONS: 'nis2check_sections',
  SUBSECTIONS: 'nis2check_subsections',
  TASKS: 'nis2check_tasks',
  METADATA: 'nis2check_metadata'
};

// --- Storage Operations ---
// To migrate to a database backend, replace these function bodies
// with fetch() calls to REST endpoints. The function signatures stay the same.

export function loadTasks() {
  try {
    const raw = localStorage.getItem(KEYS.TASKS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load tasks from localStorage:', e);
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      // Surface to UI via store
      throw new Error('STORAGE_FULL');
    }
    console.error('Failed to save tasks:', e);
  }
}

export function loadSections() { /* similar pattern */ }
export function saveSections(sections) { /* similar pattern */ }
export function loadSubsections() { /* similar pattern */ }
export function saveSubsections(subsections) { /* similar pattern */ }
export function loadMetadata() { /* similar pattern */ }
export function saveMetadata(metadata) { /* similar pattern */ }

export function isInitialized() {
  return localStorage.getItem(KEYS.INITIALIZED) === 'true';
}

export function setInitialized() {
  localStorage.setItem(KEYS.INITIALIZED, 'true');
}

export function clearAll() {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
}
```

**Migration path:** When adding a database backend, replace each function body with an HTTP fetch to the corresponding API endpoint. The Svelte stores call these functions and remain unchanged. The repository module is the single seam between the frontend application logic and the persistence mechanism.

### 4.6 Chart/Visualization Approach

**Recommended: Chart.js 4.x (via svelte-chartjs or direct Canvas API)**

- Lightweight (~60 KB gzipped for the tree-shaken subset we need).
- Canvas-based rendering handles 200 data points without performance issues.
- Two chart types needed: horizontal bar (section progress) and doughnut (status distribution).
- Responsive by default.
- Color customization supports the monochrome-except-charts requirement.

**What we rejected:**
- D3.js: Too low-level for two chart types. Massive bundle for what we need.
- Recharts/Nivo: React-specific libraries.
- SVG hand-rolled: More work than using Chart.js for standard chart types.

**Chart color palette (exception to monochrome rule):**
```javascript
const STATUS_COLORS = {
  to_do: '#90A4AE',        // Blue Grey 300
  in_progress: '#42A5F5',  // Blue 400
  to_be_reviewed: '#FFA726', // Orange 400
  done: '#66BB6A'           // Green 400
};
```

### 4.7 Drag-and-Drop (Kanban)

**Recommended: HTML5 Drag and Drop API (native)**

For the MVP, native HTML5 DnD is sufficient:

```svelte
<!-- KanbanCard.svelte -->
<div
  draggable="true"
  ondragstart={(e) => e.dataTransfer.setData('text/plain', task.id)}
  class="kanban-card"
>
  {task.title}
</div>

<!-- KanbanColumn.svelte -->
<div
  ondragover={(e) => e.preventDefault()}
  ondrop={(e) => {
    const taskId = e.dataTransfer.getData('text/plain');
    updateTaskStatus(taskId, column.status);
  }}
  class="kanban-column"
>
  ...
</div>
```

**Why native DnD over a library:**
- No additional bundle size.
- The Kanban interaction is simple: pick up a card, drop it in another column. No sorting within columns, no multi-select, no nested draggable areas.
- Touch support can be added with a small polyfill (~3 KB) if needed, or by adding `touchstart`/`touchmove`/`touchend` handlers.

**What we rejected:**
- SortableJS / dnd-kit: Overkill. We do not need sortable lists, only column-to-column transfers.

**Mobile fallback:** On screens <768px, Kanban columns stack vertically. Drag-and-drop is less usable on mobile, so each card also has a status dropdown (same as List view) for touch-friendly status changes.

### 4.8 Search Architecture

Search runs entirely client-side on the in-memory task array. No index building needed for 200 tasks.

**`services/search.js`:**
```javascript
export function searchTasks(query, tasks, sections, subsections) {
  if (!query || query.trim().length === 0) return [];

  const tokens = query.toLowerCase().trim().split(/\s+/);

  const results = tasks
    .map(task => {
      const titleLower = task.title.toLowerCase();
      const descLower = task.description.toLowerCase();
      const notesLower = (task.notes || '').toLowerCase();

      const allMatch = tokens.every(token =>
        titleLower.includes(token) ||
        descLower.includes(token) ||
        notesLower.includes(token)
      );

      if (!allMatch) return null;

      // Score by match location
      let score = 0;
      tokens.forEach(token => {
        if (titleLower.includes(token)) score += 10;
        if (descLower.includes(token)) score += 5;
        if (notesLower.includes(token)) score += 2;
      });

      return { task, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score ||
      new Date(b.task.updated_at) - new Date(a.task.updated_at))
    .slice(0, 10)
    .map(r => r.task);

  return results;
}
```

Search input is debounced at 300ms. Results display in an overlay dropdown below the search bar. Keyboard navigation (ArrowDown/ArrowUp/Enter/Escape) is handled in the SearchBar component.

### 4.9 Filter Architecture

Filters live in the filter store and are applied as derived computations:

```javascript
// In the tasks store or a derived module
let filteredTasks = $derived(() => {
  let result = tasks;

  if (sectionFilter) {
    result = result.filter(t => t.section_id === sectionFilter);
  }
  if (subsectionFilter) {
    result = result.filter(t => t.subsection_id === subsectionFilter);
  }
  if (statusFilter.size > 0) {
    result = result.filter(t => statusFilter.has(t.status));
  }

  return result;
});
```

Filters are shared between List and Kanban views. Changing views preserves the active filters. The FilterBar component renders dropdowns for section (single-select), subsection (single-select, dependent on section), and status (multi-select checkboxes). Active filters display as dismissable chips above the task list.

### 4.10 Import/Export

**Export** reads all data from the stores, constructs the JSON envelope with version and timestamp metadata, creates a Blob, and triggers a download via a temporary `<a>` element:

```javascript
export function exportData(sections, subsections, tasks, metadata) {
  const exportObj = {
    version: APP_VERSION,
    exported_at: new Date().toISOString(),
    data: { sections, subsections, tasks, metadata }
  };

  const blob = new Blob(
    [JSON.stringify(exportObj, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nis2check_export_${formatDateForFilename(new Date())}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
```

**Import** uses a hidden `<input type="file" accept=".json">`, validates the uploaded JSON against the schema (version compatibility, required fields, valid UUIDs, valid status values, referential integrity), shows a confirmation dialog, then replaces all localStorage data and refreshes the stores.

### 4.11 Responsive Design Approach

**Strategy: Mobile-first CSS with three breakpoints**

```css
/* Base styles: mobile (360px+) */
.kanban-board { display: flex; flex-direction: column; gap: 16px; }

/* Tablet (768px+) */
@media (min-width: 768px) {
  .kanban-board { flex-direction: row; }
  .kanban-column { flex: 1; }
}

/* Desktop (1024px+) */
@media (min-width: 1024px) {
  .dashboard-grid { grid-template-columns: repeat(3, 1fr); }
  .task-detail { width: 50%; position: fixed; right: 0; }
}
```

**Key responsive behaviors:**
- **Navigation:** Full horizontal nav on desktop. Hamburger + slide-out drawer on mobile.
- **Dashboard:** Single column on mobile, 2-3 column CSS Grid on desktop.
- **List view:** Full table on desktop. On mobile, each task row becomes a stacked card layout.
- **Kanban:** Stacked columns on mobile, horizontal columns on desktop. Mobile cards include a status dropdown as DnD fallback.
- **Task Detail:** Full-screen modal on mobile, side panel (50% width, slides from right) on desktop.
- **Touch targets:** Minimum 44x44px for all interactive elements on mobile.

**Font Loading:**
Noto Sans is self-hosted (woff2 files in `static/fonts/`). Loaded via `@font-face` with `font-display: swap` to avoid FOIT (flash of invisible text).

---

## 5. Data Architecture

### 5.1 Entity Relationship Diagram

```
+------------------+       +--------------------+       +------------------+
|    Section       |       |    Subsection      |       |      Task        |
+------------------+       +--------------------+       +------------------+
| id: UUID (PK)   |--1:N--| id: UUID (PK)      |--1:N--| id: UUID (PK)    |
| section_title    |       | section_id: UUID(FK)|       | title            |
| order: int       |       | subsection_title   |       | description      |
+------------------+       | order: int         |       | status: enum     |
                           +--------------------+       | section_id (FK)  |
                                                        | subsection_id(FK)|
                                                        | notes: text      |
                                                        | created_at: ISO  |
                                                        | updated_at: ISO  |
                                                        | order: int       |
                                                        +------------------+
```

Relationships:
- Section 1 : N Subsection (a section contains multiple subsections)
- Subsection 1 : N Task (a subsection contains multiple tasks)
- Task references both section_id and subsection_id for denormalized query efficiency

### 5.2 localStorage Schema

| Key | Type | Size Estimate | Description |
|---|---|---|---|
| `nis2check_initialized` | `"true"` string | ~4 bytes | App initialization flag |
| `nis2check_version` | string | ~10 bytes | App version (semver) |
| `nis2check_template_version` | string | ~10 bytes | Template version loaded |
| `nis2check_sections` | JSON array | ~1 KB | 5 sections |
| `nis2check_subsections` | JSON array | ~3 KB | ~12 subsections |
| `nis2check_tasks` | JSON array | ~100 KB | ~65 tasks (from audit.json) |
| `nis2check_metadata` | JSON object | ~500 bytes | Timestamps, counts |
| **Total** | | **~105 KB** | **~2% of 5 MB limit** |

### 5.3 Task Entity (Full Schema)

```json
{
  "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
  "title": "Documentatie Organizationala",
  "description": "Verificarea existentei documentatiei oficiale...",
  "status": "to_do",
  "section_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "subsection_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "notes": "",
  "created_at": "2026-02-13T10:00:00Z",
  "updated_at": "2026-02-13T10:00:00Z",
  "order": 1
}
```

**Field constraints:**
- `id`: UUID v4, generated client-side via `crypto.randomUUID()`
- `title`: string, max 200 characters, read-only after initialization
- `description`: string, max 2000 characters, read-only after initialization
- `status`: one of `to_do`, `in_progress`, `to_be_reviewed`, `done`
- `notes`: string, max 2000 characters, user-editable
- `created_at`: ISO 8601, set once at initialization, never modified
- `updated_at`: ISO 8601, updated on every status or notes change
- `order`: integer, preserves display order from template

### 5.4 Task State Machine

```
                 +--------+
          +----->| To do  |<-----+
          |      +--------+      |
          |          |           |
          |          v           |
          |   +-----------+     |
          +---| In        |<----+
          |   | progress  |     |
          |   +-----------+     |
          |          |          |
          |          v          |
          |  +--------------+   |
          +--| To be        |---+
          |  | reviewed     |   |
          |  +--------------+   |
          |          |          |
          |          v          |
          |     +--------+     |
          +-----| Done   |-----+
                +--------+

  MVP: All transitions are allowed (no restrictions).
  Any status can move to any other status.
```

**On every transition:**
1. Update `task.status` to the new value
2. Update `task.updated_at` to current ISO 8601 timestamp
3. Write tasks array to localStorage
4. Log transition to browser console: `Task [id]: [old_status] -> [new_status]`

### 5.5 Template JSON Structure (as served by backend)

The `audit.json` file served by `/api/template` has this structure:

```json
[
  {
    "section_title": "Cerinte Organizationale",
    "subsections": [
      {
        "subsection_title": "Managementul Riscului",
        "tasks": [
          {
            "title": "Documentatie Organizationala",
            "description": "Verificarea existentei..."
          }
        ]
      }
    ]
  }
]
```

Note: The template does NOT contain IDs, statuses, timestamps, or notes. These are generated client-side during initialization. The template is a read-only definition of the audit structure.

**Template enrichment (client-side, during initialization):**

```javascript
function enrichTemplate(template) {
  const sections = [];
  const subsections = [];
  const tasks = [];
  const now = new Date().toISOString();

  template.forEach((section, sIdx) => {
    const sectionId = crypto.randomUUID();
    sections.push({
      id: sectionId,
      section_title: section.section_title,
      order: sIdx + 1
    });

    section.subsections.forEach((sub, subIdx) => {
      const subsectionId = crypto.randomUUID();
      subsections.push({
        id: subsectionId,
        section_id: sectionId,
        subsection_title: sub.subsection_title,
        order: subIdx + 1
      });

      sub.tasks.forEach((task, tIdx) => {
        tasks.push({
          id: crypto.randomUUID(),
          title: task.title,
          description: task.description,
          status: 'to_do',
          section_id: sectionId,
          subsection_id: subsectionId,
          notes: '',
          created_at: now,
          updated_at: now,
          order: tIdx + 1
        });
      });
    });
  });

  return { sections, subsections, tasks };
}
```

### 5.6 Data Validation Strategy

**On template load (initialization):**
- Verify JSON parses correctly
- Verify template is an array with at least one section
- Verify each section has `section_title` and `subsections` array
- Verify each subsection has `subsection_title` and `tasks` array
- Verify each task has `title` and `description`

**On import:**
- Verify JSON parses correctly
- Verify `version` field exists and major version matches
- Verify `data.sections`, `data.subsections`, `data.tasks` are arrays
- Verify all required fields present on each entity
- Verify all IDs are valid UUID v4 format
- Verify all `status` values are one of the four valid values
- Verify all timestamps are valid ISO 8601
- Verify referential integrity: every task's `section_id` exists in sections, every task's `subsection_id` exists in subsections
- Verify `notes` field does not exceed 2000 characters

**On user input (notes field):**
- Max 2000 characters (enforced by textarea `maxlength`)
- Svelte's template syntax (`{expression}`) auto-escapes HTML, preventing XSS. No manual sanitization needed for rendering. The current design does not use `{@html}` anywhere. If `{@html}` were ever needed in the future, content would need to be run through DOMPurify first.

### 5.7 Migration Path to Database

The repository pattern (Section 4.5) is the primary enabler. When migrating to SQLite or PostgreSQL:

1. **Add Go API endpoints** for CRUD operations:
   - `GET /api/sections` / `GET /api/subsections` / `GET /api/tasks`
   - `PATCH /api/tasks/:id` (update status, notes)
   - `POST /api/import` / `GET /api/export`

2. **Replace `repository/storage.js`** function bodies:
   ```javascript
   // Before (localStorage)
   export function loadTasks() {
     return JSON.parse(localStorage.getItem(KEYS.TASKS) || '[]');
   }

   // After (API)
   export async function loadTasks() {
     const res = await fetch('/api/tasks');
     return res.json();
   }
   ```

3. **Make store initialization async** -- the stores would need to `await` the repository calls on startup. This is the largest change, but Svelte 5's `$effect` handles async patterns.

4. **Database schema** maps 1:1 from the localStorage JSON structure:
   - `nis2check_sections` array -> `sections` table
   - `nis2check_subsections` array -> `subsections` table
   - `nis2check_tasks` array -> `tasks` table
   - UUIDs, timestamps, and field types are already database-compatible

5. **Data migration** is straightforward: export from localStorage (the existing export feature produces the correct format), import into the database via a migration endpoint.

---

## 6. API Design

### 6.1 Endpoint Reference

| Method | Path | Purpose | Cache | Response |
|---|---|---|---|---|
| `GET` | `/` | Serve SPA entry point (index.html) | `no-cache` | `200` text/html |
| `GET` | `/assets/*` | Serve static assets (JS, CSS, fonts) | `immutable, max-age=31536000` | `200` varies |
| `GET` | `/api/template` | Return NIS2 audit task template | `public, max-age=3600` | `200` application/json |
| `GET` | `/api/health` | Health check | `no-store` | `200` application/json |
| `GET` | `/*` | SPA fallback (any unmatched path -> index.html) | `no-cache` | `200` text/html |

### 6.2 GET /api/template

**Request:** No parameters, no body, no authentication.

**Response (200):**
```json
[
  {
    "section_title": "string",
    "subsections": [
      {
        "subsection_title": "string",
        "tasks": [
          {
            "title": "string",
            "description": "string"
          }
        ]
      }
    ]
  }
]
```

**Response (500):**
```json
{
  "error": "template_load_failed",
  "message": "Failed to load audit template"
}
```

This endpoint is called exactly once per user -- during first initialization. After that, all data lives in localStorage and this endpoint is never called again (unless the user resets the app).

### 6.3 GET /api/health

**Response (200):**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2026-02-13T10:30:00Z"
}
```

Used for Docker health checks and monitoring.

### 6.4 Error Handling Strategy

**Backend errors:**
- All error responses use a consistent JSON format: `{ "error": "error_code", "message": "Human-readable description" }`
- HTTP status codes: 200 (success), 404 (not found, for non-SPA routes if any), 500 (template read failure)
- Errors are logged server-side via `slog`

**Frontend errors:**
- Template fetch failure: retry 3 times with exponential backoff (1s, 2s, 4s). After 3 failures, display Romanian error message.
- localStorage quota exceeded: display "Spatiul de stocare este plin" message with export suggestion.
- localStorage corruption: detect on load (JSON parse failure), offer reset option.
- Import validation failure: display specific Romanian error message for each validation rule that failed.
- All errors logged to `console.error` with structured context.

---

## 7. Build and Deployment

### 7.1 Build Pipeline

```
                   Build Pipeline
                   ==============

  [1] Frontend Build (Vite)
      cd frontend && npm ci && npm run build
      Output: frontend/dist/
        index.html
        assets/
          index-[hash].js
          index-[hash].css

  [2] Copy build output to backend embed path
      cp -r frontend/dist/ backend/dist/
      cp nis2-data/audit.json backend/data/audit.json

  [3] Backend Build (Go)
      cd backend && go build -o nis2check ./cmd/server
      Output: backend/nis2check (single binary, ~15-20 MB)
      Contains: embedded dist/, embedded audit.json

  [4] Docker Image
      COPY nis2check /app/nis2check
      ENTRYPOINT ["/app/nis2check"]
      Output: ~25 MB image (Alpine + binary)
```

### 7.2 Dockerfile (Multi-Stage)

```dockerfile
# Stage 1: Build frontend
FROM node:20-alpine AS frontend
WORKDIR /build/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build backend with embedded frontend
FROM golang:1.26-alpine AS backend
WORKDIR /build/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
COPY --from=frontend /build/frontend/dist ./dist/
COPY nis2-data/audit.json ./data/audit.json
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o nis2check ./cmd/server

# Stage 3: Minimal production image
FROM alpine:3.19
RUN apk --no-cache add ca-certificates
WORKDIR /app
COPY --from=backend /build/backend/nis2check .
EXPOSE 8080
USER nobody:nobody
ENTRYPOINT ["./nis2check"]
```

### 7.3 Docker Compose

```yaml
services:
  nis2check:
    build: .
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:8080/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3
```

No volumes. No other services. One container.

### 7.4 Development Workflow

**Backend development:**
```bash
cd backend
go run ./cmd/server
# Serves on :8080
```

**Frontend development:**
```bash
cd frontend
npm install
npm run dev
# Vite dev server on :5173 with HMR
# Proxy /api/* to localhost:8080 (configured in vite.config.js)
```

**Vite proxy config (`vite.config.js`):**
```javascript
export default defineConfig({
  plugins: [svelte()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080'
    }
  }
});
```

**Full stack (production-like):**
```bash
docker compose up --build
# Access at http://localhost:8080
```

---

## 8. Security Considerations

Even though this is a single-user, localStorage-only pilot, the following security controls are built in from the start. They are low-cost to implement and establish good defaults for when the application evolves.

### 8.1 Content Security Policy (CSP)

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self' 'unsafe-inline';
  font-src 'self';
  img-src 'self' data:;
  connect-src 'self';
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
```

`'unsafe-inline'` for styles is needed because Svelte injects component styles as `<style>` tags. `script-src` is restricted to `'self'` -- no inline scripts. This blocks the most common XSS attack vectors.

### 8.2 XSS Prevention

- Svelte's template syntax (`{expression}`) auto-escapes HTML entities. This is the default and covers all rendering in the application.
- The application does NOT use `{@html}` anywhere. Task titles, descriptions, and notes are rendered as text content, never as HTML.
- The notes field has a 2000-character limit enforced client-side.
- Import validation rejects data that does not match the expected schema.
- No user input is ever used in `innerHTML`, dynamic script construction, or URL construction without validation.

### 8.3 Other Security Headers

| Header | Value | Purpose |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME-type sniffing |
| `X-Frame-Options` | `DENY` | Prevent clickjacking |
| `X-XSS-Protection` | `0` | Disable legacy XSS filter (CSP handles this) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limit referrer leakage |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disable unnecessary APIs |

### 8.4 Input Validation

All user-modifiable fields (task notes, imported JSON) are validated:
- String length limits enforced
- Status enum values checked against whitelist
- UUIDs checked against regex pattern
- Timestamps validated as ISO 8601

### 8.5 HTTPS

The Go server itself serves HTTP. HTTPS termination is expected to be handled by a reverse proxy (nginx, Caddy, cloud load balancer) in production. The Docker Compose setup is suitable for local/trusted network use. For internet-facing deployment, add a TLS-terminating reverse proxy.

### 8.6 Dependency Security

- Frontend: `npm audit` as part of CI pipeline. Lock file (`package-lock.json`) committed.
- Backend: `go mod verify` and `govulncheck` as part of CI pipeline. Lock file (`go.sum`) committed.
- Docker base images pinned to specific versions (not `latest`).

---

## 9. Performance Strategy

### 9.1 Bundle Size Budget

| Asset | Target | Approach |
|---|---|---|
| HTML | <5 KB | Single index.html, minimal markup |
| CSS | <20 KB | Component-scoped Svelte CSS, no framework |
| JavaScript | <80 KB gzipped | Svelte compiles to small output; Chart.js tree-shaken |
| Fonts | <100 KB | Noto Sans woff2, subset to Latin + Romanian characters |
| **Total** | **<205 KB** | Well under the 2s load target on 10 Mbps |

### 9.2 Font Optimization

Self-host Noto Sans as woff2 (best compression). Subset to Latin Extended-A (covers Romanian diacritics) to reduce font file size. Load with `font-display: swap` to show content immediately with a fallback font, then swap when the custom font is ready.

```css
@font-face {
  font-family: 'Noto Sans';
  src: url('/fonts/NotoSans-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
```

### 9.3 Caching Strategy

- **Static assets** (JS, CSS, fonts): Immutable caching with content-hash filenames. Served with `Cache-Control: public, max-age=31536000, immutable`. Browser caches indefinitely; new deploys generate new hashes.
- **index.html**: `Cache-Control: no-cache` ensures the browser always checks for the latest version. Small file (~5 KB), so revalidation cost is negligible.
- **Template JSON**: `Cache-Control: public, max-age=3600`. Called once per initialization; the 1-hour cache prevents unnecessary re-fetches during development/testing.

### 9.4 Runtime Performance

- **localStorage reads:** Once at startup. All subsequent reads come from in-memory Svelte stores. No repeated localStorage parsing during user interaction.
- **localStorage writes:** Debounced via `$effect`. Each state mutation triggers a write, but Svelte batches synchronous mutations into a single effect execution.
- **Search:** Linear scan of in-memory array. For 200 tasks with three string fields, this completes in <5ms. No search index needed.
- **Filtering:** Derived state recomputed automatically by Svelte's reactivity. For 200 tasks, array filter operations complete in <1ms.
- **Chart rendering:** Chart.js uses Canvas, which handles the data volume (5 sections, 4 status values) without any concern.

### 9.5 What We Explicitly Do NOT Do

- No code splitting / lazy loading of routes. The entire app is ~80 KB gzipped. Splitting would add complexity for negligible benefit.
- No virtual scrolling for the List view. 200 rows render in <50ms. Virtual scrolling is warranted at 1000+ rows.
- No web workers for search. In-memory search of 200 items is sub-5ms on the main thread.
- No service worker / PWA for offline. The backend is needed only for initial template load; after that, the app works offline naturally (all data in localStorage, all assets cached). A service worker adds complexity without clear value for the pilot.

---

## 10. Testing Strategy

### 10.1 Testing Pyramid

```
          /\
         /  \        E2E Tests (Playwright)
        / 5  \       Critical user flows only
       /------\
      /        \     Integration Tests
     /    10    \    Store + repository interaction
    /------------\
   /              \  Unit Tests
  /      85%       \ Pure functions: search, validation, date formatting,
 /                  \ template enrichment, import/export logic
/--------------------\
```

### 10.2 Unit Tests (Vitest)

**What to test:**
- `services/search.js` -- tokenization, scoring, ranking, edge cases (empty query, no matches, diacritics)
- `services/validation.js` -- UUID validation, status validation, schema validation for import
- `services/importExport.js` -- export format correctness, import validation and rejection
- `services/template.js` -- template enrichment (UUID generation, field assignment)
- `utils/date.js` -- ro-RO locale formatting
- `repository/storage.js` -- load/save with mocked localStorage (success, parse error, quota exceeded)

**What NOT to unit test:**
- Svelte component rendering (use integration/E2E for this)
- CSS styling
- Third-party libraries (Chart.js)

**Coverage target:** >70% for files in `services/`, `utils/`, `repository/`.

### 10.3 Backend Tests (Go)

**What to test:**
- `handler/template.go` -- returns 200 with valid JSON, correct content-type, correct cache headers
- `handler/health.go` -- returns 200 with expected JSON structure
- `handler/spa.go` -- returns index.html for unknown paths, correct content-type
- `middleware/security.go` -- all security headers present in response
- `middleware/cors.go` -- correct CORS behavior for same-origin and cross-origin requests

**Framework:** Go standard `testing` package + `net/http/httptest`.

**Coverage target:** >80% for `internal/` packages.

### 10.4 E2E Tests (Playwright)

Five critical flows:

1. **Initialization:** First visit -> landing page -> click "Incepe" -> template loads -> dashboard renders with correct task counts.
2. **Task status update:** Navigate to List view -> change task status via dropdown -> verify status persists after page reload -> verify Dashboard metrics update.
3. **Kanban drag-and-drop:** Navigate to Kanban -> drag card from "To do" to "In progress" -> verify card moves, count updates, localStorage updated.
4. **Search:** Type query in search bar -> verify results appear -> click result -> verify task detail opens.
5. **Export/Import cycle:** Export data -> reset app -> import exported file -> verify all data restored correctly.

**Browser matrix:** Chrome (required), Firefox (nice to have), Safari (nice to have).
**Viewport matrix:** Desktop (1280x720), Mobile (360x640).

### 10.5 Manual Testing Checklist

- [ ] Keyboard navigation through all views (Tab, Enter, Escape, Arrow keys)
- [ ] Screen reader announces status changes and modal openings
- [ ] Color contrast passes WCAG AA (test with Lighthouse)
- [ ] Mobile touch targets are >= 44x44px
- [ ] Romanian diacritics render correctly in all views
- [ ] App functions after clearing browser cache (cold load)
- [ ] localStorage corruption recovery (manually corrupt data, verify error handling)

---

## 11. Project Directory Structure (Complete)

```
nis2check/
  CLAUDE.md                       # Stack and design constraints
  SPEC.md                         # Technical specification
  ARCHITECTURE.md                 # This document
  docker-compose.yml              # Single-service compose file
  Dockerfile                      # Multi-stage build
  .gitignore

  nis2-data/
    audit.json                    # NIS2 audit task template (source of truth)

  backend/
    cmd/
      server/
        main.go                   # Entry point
    internal/
      handler/
        spa.go
        template.go
        health.go
      middleware/
        security.go
        logging.go
        cors.go
      config/
        config.go
    embed.go                      # go:embed directives
    dist/                         # Svelte build output (copied during build, gitignored)
    data/
      audit.json                  # Copied from nis2-data/ during build (gitignored)
    go.mod
    go.sum

  frontend/
    src/
      App.svelte
      main.js
      app.css
      lib/
        components/               # (see Section 4.1 for full tree)
        stores/
        repository/
        services/
        utils/
        constants/
    static/
      fonts/
      favicon.svg
    index.html
    vite.config.js
    package.json
    package-lock.json
```

---

## 12. Design Decisions Summary

| Decision | Choice | Rationale | Alternative Rejected |
|---|---|---|---|
| Backend router | Go stdlib `http.ServeMux` | 4 routes, zero dependencies | gorilla/mux, chi (unnecessary dependency) |
| Asset embedding | `go:embed` | Single binary, no runtime file I/O | Docker volume mounts (adds deployment complexity) |
| Frontend framework | Svelte 5 (plain, no SvelteKit) | Minimal bundle, direct reactivity | SvelteKit (unnecessary SSR/adapters for this use case) |
| Client-side routing | Custom minimal router (~50 LOC) | 4 routes, no dynamic segments | svelte-spa-router (dependency for trivial routing) |
| State management | Svelte 5 runes (`$state`, `$derived`, `$effect`) | Built-in, no additional library | Svelte stores (older API), Redux/Zustand (wrong ecosystem) |
| Charts | Chart.js 4.x | Small, Canvas-based, 2 chart types needed | D3 (too low-level), hand-rolled SVG (more effort) |
| Drag-and-drop | Native HTML5 DnD API | Simple column-to-column moves only | SortableJS (overkill for non-sortable use case) |
| Storage abstraction | Repository module pattern | Single file swap for future DB migration | Interface/class hierarchy (over-engineered for JS) |
| Search | Linear scan of in-memory array | 200 items, sub-5ms execution | Lunr.js/FlexSearch (index overhead unjustified) |
| CSS approach | Svelte scoped styles + global CSS variables | Component isolation, design system via properties | Tailwind (adds build complexity), CSS modules (redundant with Svelte scoping) |
| Font hosting | Self-hosted woff2 | No CDN dependency, CSP-compliant, subsetted | Google Fonts CDN (external dependency, privacy, CSP issues) |
| Docker image | Alpine + static binary | ~25 MB image, minimal attack surface | Distroless (similar size, less debuggable), Ubuntu (larger) |

---

## 13. Open Decisions and Assumptions

### Assumptions Made

1. **Go 1.26 is available** with the enhanced `http.ServeMux` from Go 1.22+. If Go 1.26 introduces breaking changes to the standard library, this document will be updated.
2. **The audit.json file is final** for the MVP. Template versioning and update mechanisms are deferred to post-MVP.
3. **Single-language (Romanian) only.** No i18n framework needed. Romanian strings are kept in a `constants/i18n.js` file for organization, but no dynamic language switching is built.
4. **Deployment is on a trusted local network** or behind a TLS-terminating reverse proxy. The Go server does not handle TLS directly.

### Decisions Deferred

1. **PWA / Service Worker:** Not implemented in MVP. The app already works offline after initial template load (all assets cached by browser, all data in localStorage). Adding a service worker would only improve the cold-start-while-offline scenario, which is unlikely for the pilot.
2. **Virtualized list rendering:** Not needed at 200 tasks. If the template grows beyond 500 tasks, implement virtual scrolling for the List view using a lightweight library or a custom IntersectionObserver approach.
3. **Accessibility audit tooling in CI:** Manual testing for MVP. Add axe-core integration in Playwright tests for post-MVP.

---

## 14. Appendix: Svelte 5 Runes Quick Reference

Since Svelte 5 runes may be unfamiliar, here is a brief reference for the patterns used in this architecture:

| Rune | Purpose | Usage in NIS2CHECK |
|---|---|---|
| `$state(value)` | Declares reactive state | Task array, filter values, UI flags |
| `$derived(expression)` | Computed value that auto-updates | tasksByStatus, stats, filteredTasks |
| `$effect(() => { ... })` | Side effect on state change | localStorage sync, console logging |
| `$props()` | Declare component props | Passing task data to child components |
| `$bindable()` | Two-way binding prop | Status dropdown value |

Runes replace Svelte 4's `writable()` / `derived()` / `$:` reactive statements. They provide the same reactivity with less boilerplate and better TypeScript support.
