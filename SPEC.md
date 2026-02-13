# Technical Specification: NIS2CHECK
## Audit Management Platform for NIS2 Compliance (Romania)

**Version:** 1.0
**Date:** 2026-02-13
**Status:** Draft
**Target Release:** Pilot/MVP

---

## 1. Project Overview

### 1.1 Purpose
NIS2CHECK is a single-user web application designed to help Romanian organizations manage and track their NIS2 (Network and Information Security Directive 2) compliance audits. The platform provides a structured approach to managing audit tasks, visualizing progress, and maintaining compliance documentation.

### 1.2 Scope
This specification covers the pilot/MVP version of NIS2CHECK, which includes:
- Client-side data storage (localStorage)
- Pre-defined task templates based on Romanian NIS2 requirements
- Multi-view task management (Dashboard, List, Kanban)
- Import/Export functionality for audit data
- Search and filter capabilities
- Romanian language interface

**Out of Scope for MVP:**
- Multi-user authentication and authorization
- Server-side data persistence
- Real-time collaboration
- Email notifications
- Document attachment management
- Automated compliance scoring beyond basic progress metrics

### 1.3 Target Users
- Information Security Officers in Romanian organizations
- Compliance managers responsible for NIS2
- IT auditors conducting NIS2 assessments
- Single-user, self-service deployment model

### 1.4 Technology Stack
- **Backend/Webserver:** Go 1.26
- **Frontend:** Svelte 5.50.3
- **Data Pipelines:** Python 3.12 (if required for template generation)
- **Containerization:** Docker & Docker Compose
- **Storage:** Browser localStorage (pilot), SQLite/PostgreSQL (future)
- **Build Tools:** Vite (for Svelte), Go modules

---

## 2. Functional Requirements

### FR-001: Landing Page / First Visit Experience
**Priority:** P0 (Critical)

**Description:**
On first visit to the application, users see a welcome screen introducing NIS2CHECK and its purpose. If the application has already been initialized (data exists in localStorage), users are directed to the Dashboard instead.

**Acceptance Criteria:**
- [ ] Landing page displays "NIS2CHECK" as the main title
- [ ] Landing page shows a brief description of the application's purpose (in Romanian)
- [ ] Landing page displays a primary call-to-action button labeled "Începe"
- [ ] Application checks localStorage for existing data on load
- [ ] If `nis2check_initialized` flag exists in localStorage, redirect to Dashboard
- [ ] If no data exists, display landing page
- [ ] Landing page follows GCP-inspired design with monochrome palette
- [ ] Page is responsive (mobile-first approach)
- [ ] Page loads in <1 second on standard broadband connection

**Data Requirements:**
```javascript
// localStorage key for initialization flag
const STORAGE_KEY_INIT = 'nis2check_initialized';
```

**UI Elements:**
- Page title (H1): "NIS2CHECK"
- Description paragraph: 100-200 words explaining NIS2 compliance auditing
- Primary button: "Începe" (centered, prominent)

---

### FR-002: Dashboard View
**Priority:** P0 (Critical)

**Description:**
The Dashboard provides an at-a-glance view of audit progress through charts, metrics, and visual indicators. It serves as the home screen for initialized applications.

**Acceptance Criteria:**
- [ ] Dashboard displays overall audit completion percentage
- [ ] Dashboard shows task distribution across all states (To do, In progress, To be reviewed, Done)
- [ ] Dashboard includes at least one chart visualizing progress by section
- [ ] Dashboard includes at least one chart visualizing progress by subsection (top 5 or filter-based)
- [ ] Dashboard shows count of total tasks, completed tasks, and remaining tasks
- [ ] Charts are color-coded (exception to monochrome rule applies here)
- [ ] Dashboard loads in <2 seconds with full dataset (~100-200 tasks)
- [ ] Dashboard is responsive and readable on mobile devices (min width: 360px)
- [ ] Navigation to List and Kanban views is accessible from Dashboard

**Metrics to Display:**
1. **Overall Progress Bar:** Percentage of tasks in "Done" state
2. **Task Status Distribution:** Pie/donut chart showing breakdown by status
3. **Section Progress:** Horizontal bar chart showing completion % per section
4. **Recent Activity:** Last 5 tasks moved to "Done" (if any)
5. **At-Risk Items:** Count of tasks in "To be reviewed" for >7 days (future enhancement)

**Performance Requirements:**
- Chart rendering: <500ms
- Data aggregation: <200ms
- Full page interactive: <2s

---

### FR-003: Task Template Loading
**Priority:** P0 (Critical)

**Description:**
On first initialization, the application loads a predefined task template from a JSON file that defines sections, subsections, and individual audit tasks per Romanian NIS2 requirements.

**Acceptance Criteria:**
- [ ] Application fetches template from `/api/template` endpoint on initialization
- [ ] Template JSON is parsed and validated against schema
- [ ] Each task is assigned a unique ID (UUID v4)
- [ ] Each task is initialized with status "To do"
- [ ] Template includes all sections, subsections, and tasks from `audit.json`
- [ ] Failed template load displays user-friendly error message in Romanian
- [ ] Template loading includes retry logic (3 attempts with exponential backoff)
- [ ] Successfully loaded template is stored in localStorage
- [ ] Template includes metadata: version, last_updated, total_task_count

**Template JSON Schema:**
```json
{
  "version": "string (semver)",
  "last_updated": "ISO 8601 timestamp",
  "sections": [
    {
      "id": "uuid",
      "section_title": "string",
      "subsections": [
        {
          "id": "uuid",
          "subsection_title": "string",
          "tasks": [
            {
              "id": "uuid",
              "title": "string",
              "description": "string"
            }
          ]
        }
      ]
    }
  ]
}
```

**Data Transformation:**
On load, enhance each task with runtime properties:
```json
{
  "id": "uuid (generated)",
  "title": "string (from template)",
  "description": "string (from template)",
  "status": "to_do (default)",
  "created_at": "ISO 8601 timestamp",
  "updated_at": "ISO 8601 timestamp",
  "section_id": "uuid (parent section)",
  "subsection_id": "uuid (parent subsection)",
  "notes": "string (user-editable, default empty)"
}
```

---

### FR-004: List View
**Priority:** P0 (Critical)

**Description:**
Provides a tabular, hierarchical view of all audit tasks organized by sections and subsections. Supports inline status changes and task detail viewing.

**Acceptance Criteria:**
- [ ] List view displays tasks grouped by section, then by subsection
- [ ] Sections are collapsible/expandable
- [ ] Subsections are collapsible/expandable
- [ ] Each task row displays: title, status badge, last updated date
- [ ] Clicking a task row opens task detail panel
- [ ] Status can be changed via dropdown in task row
- [ ] List supports sorting by: title (A-Z), status, last updated
- [ ] List renders 100+ tasks without noticeable lag (<500ms)
- [ ] Current sort and expand/collapse state is preserved in sessionStorage
- [ ] List view includes section/subsection progress indicators (X/Y tasks done)

**UI Layout:**
```
[Section Title] [Progress: 10/25] [Collapse/Expand]
  [Subsection Title] [Progress: 5/10] [Collapse/Expand]
    [Task Row] [Status Dropdown] [Last Updated]
    [Task Row] [Status Dropdown] [Last Updated]
```

**Performance:**
- Initial render: <1s for 200 tasks
- Expand/collapse: <100ms
- Sort operation: <300ms

---

### FR-005: Kanban View
**Priority:** P0 (Critical)

**Description:**
Kanban board with four columns representing task states. Supports drag-and-drop task movement between columns.

**Acceptance Criteria:**
- [ ] Kanban view displays four columns: "To do", "In progress", "To be reviewed", "Done"
- [ ] Tasks are displayed as cards in their respective columns
- [ ] Task cards show: title, section/subsection labels (truncated), last updated
- [ ] Users can drag and drop tasks between columns
- [ ] Dropping a task in a new column updates its status
- [ ] Status change is immediately persisted to localStorage
- [ ] Kanban supports filtering by section/subsection (dropdown filter)
- [ ] Each column shows task count in header
- [ ] Cards are visually grouped by section (color-coded border or label)
- [ ] Kanban is responsive: stacks columns vertically on mobile (<768px width)

**Column Definitions:**
| Column ID | Display Name (RO) | Status Value | Description |
|-----------|------------------|--------------|-------------|
| `to_do` | To do | `to_do` | Not started |
| `in_progress` | In progress | `in_progress` | Active work |
| `to_be_reviewed` | To be reviewed | `to_be_reviewed` | Awaiting verification |
| `done` | Done | `done` | Completed |

**Drag-and-Drop Behavior:**
- Task cards are draggable within and between columns
- Drop zones highlight on drag-over
- Invalid drops are rejected (none for MVP)
- Successful drop triggers status update + localStorage save
- Drop action updates `updated_at` timestamp

**Performance:**
- Render 200 tasks across 4 columns: <1.5s
- Drag-and-drop state update: <100ms
- Visual feedback on drag: <16ms (60fps)

---

### FR-006: Task Detail View
**Priority:** P1 (High)

**Description:**
Modal or side-panel displaying full task information with ability to edit status and add notes.

**Acceptance Criteria:**
- [ ] Task detail opens in modal or slide-out panel
- [ ] Display task title (read-only)
- [ ] Display task description (read-only)
- [ ] Display current status with dropdown to change
- [ ] Display section and subsection names (read-only, breadcrumb style)
- [ ] Display created_at and updated_at timestamps
- [ ] Provide textarea for user notes (editable, max 2000 characters)
- [ ] Include "Save" and "Cancel" buttons
- [ ] Save button persists changes to localStorage
- [ ] Cancel button discards unsaved changes and closes detail view
- [ ] Detail view is keyboard accessible (ESC to close, tab navigation)
- [ ] Detail view is responsive (full screen on mobile)

**Validation:**
- Notes field: max 2000 characters (client-side validation)
- Status field: must be one of four valid states

**Data Updated:**
- `status` (if changed)
- `notes` (if edited)
- `updated_at` (always updated on save)

---

### FR-007: Task State Management
**Priority:** P0 (Critical)

**Description:**
Define and enforce the state machine for task status transitions.

**State Diagram:**
```
[To do] → [In progress] → [To be reviewed] → [Done]
   ↓            ↓                ↓              ↓
   └────────────┴────────────────┴──────────────┘
              (All transitions allowed for MVP)
```

**Acceptance Criteria:**
- [ ] Tasks can transition to any of the four states (no restrictions in MVP)
- [ ] Each status change updates `updated_at` timestamp
- [ ] Status changes are immediately reflected in all views (Dashboard, List, Kanban)
- [ ] localStorage is updated synchronously on status change
- [ ] State changes are logged to browser console (for debugging MVP)

**Future Enhancement (Post-MVP):**
- Restrict backward transitions (e.g., "Done" → "To do" requires admin override)
- Require notes when moving to "To be reviewed"
- Track state transition history

---

### FR-008: Import Data from JSON
**Priority:** P1 (High)

**Description:**
Allow users to import previously exported audit data, replacing or merging with current data.

**Acceptance Criteria:**
- [ ] Import button available in application header/settings
- [ ] Clicking import opens file picker dialog
- [ ] Only `.json` files are accepted
- [ ] Imported JSON is validated against export schema
- [ ] Invalid JSON shows user-friendly error message in Romanian
- [ ] User is warned that import will overwrite existing data (confirmation dialog)
- [ ] Confirmation dialog has "Anulează" (Cancel) and "Importă" (Import) buttons
- [ ] On confirm, localStorage is cleared and replaced with imported data
- [ ] Dashboard and all views refresh with imported data
- [ ] Import of 200-task dataset completes in <2 seconds
- [ ] Import action is logged to browser console

**Import JSON Schema:**
```json
{
  "version": "string (semver, must match current app version)",
  "exported_at": "ISO 8601 timestamp",
  "data": {
    "sections": [ /* full section/subsection/task hierarchy */ ],
    "tasks": [ /* flattened task array with all properties */ ]
  }
}
```

**Validation Rules:**
- `version` must match current application version (semver major.minor)
- All task IDs must be valid UUIDs
- All `status` values must be one of four valid states
- All required fields (id, title, description, status) must be present
- Timestamps must be valid ISO 8601 format

**Error Handling:**
- Version mismatch: "Versiunea fișierului importat nu este compatibilă."
- Schema validation failure: "Fișierul importat nu este valid. Verificați formatul."
- File read error: "Eroare la citirea fișierului. Încercați din nou."

---

### FR-009: Export Data to JSON
**Priority:** P1 (High)

**Description:**
Allow users to export current audit state as JSON file for backup or transfer.

**Acceptance Criteria:**
- [ ] Export button available in application header/settings
- [ ] Clicking export triggers immediate JSON file download
- [ ] Exported filename format: `nis2check_export_YYYY-MM-DD_HHmmss.json`
- [ ] Export includes all sections, subsections, tasks, and user data
- [ ] Export includes metadata: version, exported_at timestamp
- [ ] Exported JSON is formatted (pretty-printed with 2-space indent)
- [ ] Export of 200-task dataset completes in <1 second
- [ ] Exported file is valid according to import schema
- [ ] Export action is logged to browser console

**Export JSON Structure:**
```json
{
  "version": "1.0.0",
  "exported_at": "2026-02-13T10:30:00Z",
  "data": {
    "sections": [
      {
        "id": "uuid",
        "section_title": "string",
        "subsections": [
          {
            "id": "uuid",
            "subsection_title": "string",
            "tasks": [
              {
                "id": "uuid",
                "title": "string",
                "description": "string",
                "status": "to_do | in_progress | to_be_reviewed | done",
                "created_at": "ISO 8601",
                "updated_at": "ISO 8601",
                "section_id": "uuid",
                "subsection_id": "uuid",
                "notes": "string"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

---

### FR-010: Reset Application
**Priority:** P2 (Medium)

**Description:**
Provide a mechanism to completely reset the application to its initial state, clearing all user data and progress.

**Acceptance Criteria:**
- [ ] Reset button available in settings/configuration area
- [ ] Reset button is visually distinct (warning color, if exception to monochrome allowed)
- [ ] Clicking reset shows confirmation dialog with clear warning
- [ ] Confirmation dialog text: "Această acțiune va șterge toate datele și va reseta aplicația. Doriți să continuați?"
- [ ] Confirmation dialog has "Anulează" (Cancel) and "Resetează" (Reset) buttons
- [ ] On confirm, all localStorage keys prefixed with `nis2check_` are cleared
- [ ] After reset, user is redirected to landing page
- [ ] Reset action is irreversible (no undo mechanism in MVP)
- [ ] Reset action is logged to browser console

**localStorage Keys to Clear:**
- `nis2check_initialized`
- `nis2check_template_version`
- `nis2check_sections`
- `nis2check_tasks`
- `nis2check_metadata`

**UI Flow:**
1. User clicks "Resetează Aplicația" button
2. Modal appears with warning message
3. User clicks "Resetează"
4. localStorage is cleared
5. Browser redirects to `/` (landing page)
6. Landing page renders as first-time visit

---

### FR-011: Search Tasks
**Priority:** P1 (High)

**Description:**
Global search functionality to find tasks by title, description, or notes.

**Acceptance Criteria:**
- [ ] Search input field in application header (persistent across views)
- [ ] Search placeholder text: "Caută task-uri..."
- [ ] Search triggers after 300ms debounce (no search on every keystroke)
- [ ] Search is case-insensitive
- [ ] Search matches against: task title, task description, task notes
- [ ] Search supports Romanian diacritics (ă, â, î, ș, ț)
- [ ] Search results display in overlay/dropdown below search input
- [ ] Results show: task title (highlighted match), section/subsection breadcrumb
- [ ] Clicking a result opens task detail view
- [ ] Pressing ESC clears search and closes results
- [ ] Search handles 200+ tasks with <300ms response time
- [ ] Empty search query shows no results / clears results
- [ ] No results found message: "Niciun task găsit."

**Search Algorithm:**
- Tokenize search query by spaces
- Match all tokens against concatenated string: `title + description + notes`
- Rank results by:
  1. Title exact match (highest)
  2. Title partial match
  3. Description match
  4. Notes match (lowest)
- Return top 10 results

**Performance:**
- Debounce delay: 300ms
- Search execution: <200ms for 200 tasks
- Results render: <100ms

---

### FR-012: Filter Tasks
**Priority:** P1 (High)

**Description:**
Provide filtering controls to narrow down task lists by section, subsection, and status.

**Acceptance Criteria:**
- [ ] Filter controls available in List and Kanban views
- [ ] Filter by section: dropdown with all section titles + "Toate Secțiunile"
- [ ] Filter by subsection: dropdown with subsections of selected section + "Toate Subsecțiunile"
- [ ] Filter by status: multi-select with four status options + "Toate Statusurile"
- [ ] Filters are applied immediately (no "Apply" button needed)
- [ ] Filters combine with AND logic (all active filters must match)
- [ ] Filtered view updates in <200ms
- [ ] Active filters display as dismissable tags/chips above results
- [ ] Clicking "Resetează Filtre" clears all filters
- [ ] Filter state is preserved in sessionStorage during session
- [ ] Filters persist when switching between List and Kanban views

**Filter UI Layout:**
```
[Section ▼] [Subsection ▼] [Status ▼] [Resetează Filtre]
Active: [Section: X ×] [Status: Y ×] [Status: Z ×]
```

**Subsection Dropdown Behavior:**
- When no section is selected, subsection dropdown is disabled
- When a section is selected, subsection dropdown shows only that section's subsections
- Changing section filter resets subsection filter

**Performance:**
- Filter application: <200ms for 200 tasks
- Filter state save to sessionStorage: <50ms

---

### FR-013: Responsive Design
**Priority:** P0 (Critical)

**Description:**
Ensure application is fully functional and visually coherent on mobile, tablet, and desktop devices.

**Acceptance Criteria:**
- [ ] Application is usable on screens as small as 360px width
- [ ] Breakpoints defined: mobile (<768px), tablet (768-1024px), desktop (>1024px)
- [ ] Navigation adapts: hamburger menu on mobile, full nav on desktop
- [ ] Kanban view: stacks columns vertically on mobile
- [ ] Dashboard charts: responsive and readable on all screen sizes
- [ ] List view: horizontal scroll for table on mobile (or stacked cards)
- [ ] Task detail view: full screen modal on mobile, side panel on desktop
- [ ] Touch targets are minimum 44x44px on mobile
- [ ] All interactive elements are accessible via touch
- [ ] Font sizes scale appropriately (min 14px body text on mobile)
- [ ] Application tested on: Chrome Mobile, Safari iOS, Chrome Desktop, Firefox Desktop

**Design System:**
- Mobile-first approach
- Use CSS Grid and Flexbox for layouts
- Viewport meta tag: `<meta name="viewport" content="width=device-width, initial-scale=1">`

---

### FR-014: Internationalization (Romanian Language)
**Priority:** P0 (Critical)

**Description:**
All user-facing text must be in Romanian language, including UI labels, messages, and placeholders.

**Acceptance Criteria:**
- [ ] All UI labels are in Romanian
- [ ] All error messages are in Romanian
- [ ] All confirmation dialogs are in Romanian
- [ ] Date/time formatting uses Romanian locale (ro-RO)
- [ ] Number formatting uses Romanian locale (comma as decimal separator)
- [ ] Months and days displayed in Romanian
- [ ] Romanian diacritics (ă, â, î, ș, ț) render correctly
- [ ] Font supports Romanian characters (Noto Sans family does)
- [ ] All placeholder text is in Romanian
- [ ] Template data (task titles, descriptions) is in Romanian

**Romanian Translations Required:**
| English | Romanian |
|---------|----------|
| Dashboard | Tablou de Bord |
| List View | Vizualizare Lista |
| Kanban | Kanban |
| To do | To do |
| In progress | In progress |
| To be reviewed | To be reviewed |
| Done | Done |
| Search | Caută |
| Filter | Filtrează |
| Export | Exportă |
| Import | Importă |
| Reset | Resetează |
| Cancel | Anulează |
| Save | Salvează |
| Start | Începe |
| Settings | Setări |
| Tasks | Task-uri |
| Section | Secțiune |
| Subsection | Subsecțiune |
| Status | Status |
| Created | Creat |
| Updated | Actualizat |
| Description | Descriere |
| Notes | Note |

---

## 3. Non-Functional Requirements

### NFR-001: Performance
**Priority:** P0

**Requirements:**
- **Page Load Time:** Initial page load <2s on 10 Mbps connection
- **Time to Interactive (TTI):** <3s on mid-range mobile device
- **Chart Rendering:** <500ms for all dashboard charts
- **Search Response:** <300ms for 200-task search
- **Filter Application:** <200ms for any filter combination
- **State Update:** <100ms for status change (UI feedback)
- **localStorage Read:** <50ms for full dataset retrieval
- **localStorage Write:** <100ms for full dataset persist
- **Drag-and-Drop Feedback:** <16ms (60fps) for smooth interaction

**Measurement:**
- Use Lighthouse Performance audit (target score: >90)
- Use Chrome DevTools Performance profiling
- Test with throttled network (Fast 3G, Slow 3G)
- Test with CPU throttling (4x slowdown)

---

### NFR-002: Browser Support
**Priority:** P0

**Supported Browsers:**
- Chrome/Edge (Chromium) 120+
- Firefox 120+
- Safari 17+ (macOS, iOS)

**Not Supported:**
- Internet Explorer (any version)
- Opera Mini
- Browsers with JavaScript disabled

**Testing Matrix:**
| Browser | Version | Platform | Priority |
|---------|---------|----------|----------|
| Chrome | Latest | Windows 10/11 | P0 |
| Chrome | Latest | macOS | P0 |
| Chrome | Latest | Android 12+ | P0 |
| Firefox | Latest | Windows 10/11 | P1 |
| Safari | Latest | macOS | P1 |
| Safari | Latest | iOS 16+ | P0 |
| Edge | Latest | Windows 10/11 | P1 |

---

### NFR-003: Accessibility
**Priority:** P1

**Requirements:**
- **WCAG 2.1 Level AA Compliance:** Target conformance
- **Keyboard Navigation:** All functionality accessible via keyboard
- **Focus Indicators:** Visible focus states for all interactive elements
- **Color Contrast:** Minimum 4.5:1 for normal text, 3:1 for large text
- **Screen Reader Support:** Semantic HTML, ARIA labels where needed
- **Alt Text:** All informational images have descriptive alt text
- **Form Labels:** All inputs have associated labels
- **Error Identification:** Errors clearly identified and described
- **Resizable Text:** Application usable at 200% zoom
- **Touch Targets:** Minimum 44x44px on mobile devices

**Accessibility Testing:**
- Use axe DevTools for automated testing
- Manual keyboard navigation testing
- Screen reader testing (NVDA on Windows, VoiceOver on macOS/iOS)
- Color contrast verification with Lighthouse

---

### NFR-004: Security
**Priority:** P1

**Requirements:**
- **XSS Prevention:** Sanitize all user inputs (notes field)
- **Content Security Policy (CSP):** Implement restrictive CSP headers
- **HTTPS Only:** Application served over HTTPS in production
- **Secure Headers:** Set X-Content-Type-Options, X-Frame-Options, etc.
- **Input Validation:** Validate all user inputs client-side and server-side
- **localStorage Security:** No sensitive credentials stored (n/a for MVP)
- **Dependencies:** No known vulnerabilities in npm/Go dependencies
- **CORS:** Restrictive CORS policy for API endpoints

**Security Auditing:**
- Run `npm audit` and `go mod audit` regularly
- Use OWASP ZAP for basic penetration testing
- Implement SRI (Subresource Integrity) for CDN resources

---

### NFR-005: Maintainability
**Priority:** P1

**Requirements:**
- **Code Documentation:** JSDoc for complex functions, godoc for Go packages
- **Linting:** ESLint for JavaScript/Svelte, golangci-lint for Go
- **Formatting:** Prettier for frontend, gofmt for backend
- **Testing:** Unit test coverage >70% for business logic
- **Version Control:** Git with conventional commits
- **Modular Architecture:** Clear separation of concerns (components, services, stores)
- **Error Logging:** Structured logging for debugging (console in MVP, Sentry future)
- **Build Reproducibility:** Locked dependency versions (package-lock.json, go.sum)

---

### NFR-006: Scalability (Future Consideration)
**Priority:** P2

**Current Constraints:**
- localStorage limit: ~5-10MB (browser-dependent)
- Expected dataset size: 200 tasks × ~500 bytes = ~100KB (well within limits)
- No backend scaling concerns for single-user MVP

**Future Migration Path:**
- Design data models to be compatible with SQLite/PostgreSQL
- Use UUIDs for all entities (database-agnostic)
- Keep business logic separate from storage layer (use repository pattern)

---

### NFR-007: Usability
**Priority:** P0

**Requirements:**
- **Intuitive Navigation:** User can complete core tasks without training
- **Consistent UI:** GCP-inspired design patterns throughout
- **Error Recovery:** Clear error messages with actionable guidance
- **Performance Feedback:** Loading spinners, progress indicators
- **Undo/Redo:** Not required for MVP (future enhancement)
- **Tooltips:** Contextual help for complex features
- **Confirmation Dialogs:** For destructive actions (reset, import)
- **Mobile Usability:** Touch-friendly, no hover-dependent interactions

**Usability Testing:**
- Conduct informal user testing with 3-5 target users
- Measure task completion rates for key workflows
- Gather qualitative feedback on UI clarity

---

## 4. Data Model

### 4.1 Entity Definitions

#### Entity: Section
Represents a high-level category of audit requirements (e.g., "Cerințe Organizaționale").

**Attributes:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID | Yes | Unique identifier (generated) |
| `section_title` | String | Yes | Display name (Romanian) |
| `order` | Integer | No | Display order (default: index) |

**Example:**
```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "section_title": "Cerințe Organizaționale",
  "order": 1
}
```

---

#### Entity: Subsection
Represents a sub-category within a section (e.g., "Managementul Riscului").

**Attributes:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | UUID | Yes | Unique identifier (generated) |
| `section_id` | UUID | Yes | Parent section reference |
| `subsection_title` | String | Yes | Display name (Romanian) |
| `order` | Integer | No | Display order within section |

**Example:**
```json
{
  "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "section_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "subsection_title": "Managementul Riscului",
  "order": 1
}
```

---

#### Entity: Task
Represents an individual audit task/requirement.

**Attributes:**
| Field | Type | Required | Default | Constraints | Description |
|-------|------|----------|---------|-------------|-------------|
| `id` | UUID | Yes | Generated | - | Unique identifier |
| `title` | String | Yes | - | Max 200 chars | Task title |
| `description` | String | Yes | - | Max 2000 chars | Detailed description |
| `status` | Enum | Yes | `to_do` | See below | Current state |
| `section_id` | UUID | Yes | - | Must exist | Parent section |
| `subsection_id` | UUID | Yes | - | Must exist | Parent subsection |
| `notes` | String | No | Empty string | Max 2000 chars | User notes |
| `created_at` | ISO 8601 | Yes | Now | - | Creation timestamp |
| `updated_at` | ISO 8601 | Yes | Now | - | Last update timestamp |
| `order` | Integer | No | Index | - | Display order within subsection |

**Status Enum:**
```typescript
enum TaskStatus {
  TO_DO = "to_do",
  IN_PROGRESS = "in_progress",
  TO_BE_REVIEWED = "to_be_reviewed",
  DONE = "done"
}
```

**Example:**
```json
{
  "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
  "title": "Documentație Organizațională",
  "description": "Verificarea existenței documentației oficiale...",
  "status": "in_progress",
  "section_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "subsection_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "notes": "Documentația a fost identificată în SharePoint.",
  "created_at": "2026-02-13T10:00:00Z",
  "updated_at": "2026-02-13T14:30:00Z",
  "order": 1
}
```

---

### 4.2 Entity Relationships

```
Section (1) ──< (N) Subsection
Subsection (1) ──< (N) Task
```

**Referential Integrity:**
- A subsection cannot exist without a parent section
- A task cannot exist without a parent section and subsection
- Deleting a section cascades to delete all subsections and tasks (not implemented in MVP)

---

### 4.3 localStorage Schema

#### Storage Keys:
| Key | Type | Description |
|-----|------|-------------|
| `nis2check_initialized` | Boolean | Flag indicating app has been initialized |
| `nis2check_version` | String | Current application version (semver) |
| `nis2check_template_version` | String | Version of loaded template |
| `nis2check_sections` | JSON Array | Array of all sections |
| `nis2check_subsections` | JSON Array | Array of all subsections |
| `nis2check_tasks` | JSON Array | Array of all tasks |
| `nis2check_metadata` | JSON Object | App metadata (last_export, task_count, etc.) |

#### Storage Structure:

**nis2check_sections:**
```json
[
  {
    "id": "uuid",
    "section_title": "string",
    "order": 1
  }
]
```

**nis2check_subsections:**
```json
[
  {
    "id": "uuid",
    "section_id": "uuid",
    "subsection_title": "string",
    "order": 1
  }
]
```

**nis2check_tasks:**
```json
[
  {
    "id": "uuid",
    "title": "string",
    "description": "string",
    "status": "to_do",
    "section_id": "uuid",
    "subsection_id": "uuid",
    "notes": "",
    "created_at": "ISO 8601",
    "updated_at": "ISO 8601",
    "order": 1
  }
]
```

**nis2check_metadata:**
```json
{
  "initialized_at": "ISO 8601",
  "last_updated": "ISO 8601",
  "total_tasks": 123,
  "completed_tasks": 45,
  "template_version": "1.0.0",
  "app_version": "1.0.0"
}
```

---

### 4.4 Data Validation Rules

**Client-Side Validation:**
- All UUIDs must match regex: `^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$`
- Status must be one of: `to_do`, `in_progress`, `to_be_reviewed`, `done`
- Timestamps must be valid ISO 8601 format
- String lengths must respect max constraints
- Notes field: sanitize HTML to prevent XSS

**Server-Side Validation (Go Backend):**
- Re-validate all client-side rules
- Ensure referenced section_id and subsection_id exist in loaded template
- Reject malformed JSON with HTTP 400

---

## 5. User Interface Requirements

### 5.1 Design System

#### Color Palette (Monochrome)
| Color Name | Hex Code | Usage |
|------------|----------|-------|
| White | `#F2F2F2` | Backgrounds, cards, light elements |
| Black | `#222222` | Text, borders, dark elements |
| Gray-100 | `#E0E0E0` | Subtle borders, dividers |
| Gray-200 | `#BDBDBD` | Disabled states, secondary text |
| Gray-300 | `#9E9E9E` | Tertiary text, placeholders |
| Gray-800 | `#424242` | Headings, emphasized text |

**Exception:** Charts may use multi-color palettes (e.g., Google Charts default colors).

#### Typography
- **Font Family:** Noto Sans (regular, medium, bold weights)
- **Base Font Size:** 16px (desktop), 14px (mobile)
- **Line Height:** 1.5
- **Headings:**
  - H1: 32px, bold
  - H2: 24px, medium
  - H3: 20px, medium
  - H4: 18px, medium

#### Spacing Scale (8px base unit)
- xs: 4px
- sm: 8px
- md: 16px
- lg: 24px
- xl: 32px
- 2xl: 48px

#### Border Radius
- Small: 4px (buttons, inputs)
- Medium: 8px (cards)
- Large: 12px (modals)

#### Shadows
- Small: `0 1px 3px rgba(34, 34, 34, 0.12)`
- Medium: `0 4px 6px rgba(34, 34, 34, 0.16)`
- Large: `0 10px 20px rgba(34, 34, 34, 0.2)`

---

### 5.2 Page Layouts

#### Landing Page
```
┌─────────────────────────────────┐
│          [Logo/Title]           │
│           NIS2CHECK             │
│                                 │
│     [Description Paragraph]     │
│     (100-200 words in RO)       │
│                                 │
│         [Începe Button]         │
│                                 │
└─────────────────────────────────┘
```

#### Dashboard Page
```
┌─────────────────────────────────────────────────┐
│ [Header] NIS2CHECK | Dashboard | [Nav] | [User] │
├─────────────────────────────────────────────────┤
│ [Breadcrumb] Tablou de Bord                     │
├─────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌──────────┐│
│  │ Metric Card │  │ Metric Card │  │  Metric  ││
│  │  Progress   │  │   To Do     │  │   Done   ││
│  │    65%      │  │     45      │  │    78    ││
│  └─────────────┘  └─────────────┘  └──────────┘│
│                                                  │
│  ┌───────────────────────────────────────────┐  │
│  │  [Chart] Progress by Section             │  │
│  │  (Horizontal Bar Chart)                   │  │
│  └───────────────────────────────────────────┘  │
│                                                  │
│  ┌───────────────────────────────────────────┐  │
│  │  [Chart] Task Status Distribution         │  │
│  │  (Donut Chart)                             │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

#### List View
```
┌─────────────────────────────────────────────────┐
│ [Header] NIS2CHECK | Lista | [Nav] | [Search]   │
├─────────────────────────────────────────────────┤
│ [Filters] Section ▼ | Subsection ▼ | Status ▼  │
├─────────────────────────────────────────────────┤
│ ▼ Cerințe Organizaționale (10/25)               │
│   ▼ Managementul Riscului (5/10)                │
│     □ Documentație Org. | In progress | 2h ago  │
│     □ Implicarea Cond.  | To do       | 1d ago  │
│   ▶ Politici și Proc. (3/8)                     │
│ ▶ Măsuri Tehnice (15/40)                        │
└─────────────────────────────────────────────────┘
```

#### Kanban View
```
┌─────────────────────────────────────────────────┐
│ [Header] NIS2CHECK | Kanban | [Nav] | [Search]  │
├─────────────────────────────────────────────────┤
│ [Filters] Section ▼ | Subsection ▼              │
├──────────┬──────────┬──────────┬────────────────┤
│ To do    │In prog.  │To review │ Done           │
│  (45)    │  (12)    │   (8)    │  (78)          │
├──────────┼──────────┼──────────┼────────────────┤
│ [Card 1] │ [Card 5] │ [Card 9] │ [Card 10]      │
│ [Card 2] │ [Card 6] │          │ [Card 11]      │
│ [Card 3] │ [Card 7] │          │ ...            │
│ [Card 4] │ [Card 8] │          │                │
└──────────┴──────────┴──────────┴────────────────┘
```

#### Task Detail Modal
```
┌─────────────────────────────────────────┐
│ [X Close]                               │
│ Documentație Organizațională            │
│ Cerințe Org. > Managementul Riscului   │
├─────────────────────────────────────────┤
│ Descriere:                              │
│ Verificarea existenței documentației... │
│                                         │
│ Status: [Dropdown ▼] In progress        │
│                                         │
│ Note:                                   │
│ [Textarea - 2000 char max]              │
│                                         │
│ Creat: 2026-02-13 10:00                 │
│ Actualizat: 2026-02-13 14:30            │
├─────────────────────────────────────────┤
│            [Anulează] [Salvează]        │
└─────────────────────────────────────────┘
```

---

### 5.3 Navigation Structure

**Primary Navigation (Desktop):**
- Logo/Title (left, links to Dashboard)
- Dashboard
- Lista (List View)
- Kanban
- Search Bar (center/right)
- Settings/Export/Import (right, dropdown menu)

**Mobile Navigation:**
- Hamburger menu (left)
- Logo/Title (center)
- Search icon (right)
- Drawer menu with same links

**Breadcrumbs:**
- Displayed on all pages except landing
- Format: Home > Page Name
- Example: Home > Tablou de Bord

---

### 5.4 Component Specifications

#### Button Component
**Variants:**
- Primary: Black background, white text
- Secondary: White background, black border, black text
- Tertiary: Text-only, black text, no border

**States:**
- Default
- Hover: 10% opacity change
- Active: 20% opacity change
- Disabled: Gray-200 background, Gray-300 text

**Sizes:**
- Small: 32px height, 12px padding
- Medium: 40px height, 16px padding (default)
- Large: 48px height, 24px padding

#### Card Component
**Structure:**
- Border: 1px solid Gray-100
- Border Radius: 8px
- Background: White
- Padding: 16px (mobile), 24px (desktop)
- Shadow: Small (default), Medium (hover)

#### Input Component
**Structure:**
- Border: 1px solid Gray-100
- Border Radius: 4px
- Height: 40px
- Padding: 8px 12px
- Font: Noto Sans, 16px
- Focus: 2px solid Black border

**States:**
- Default
- Focus
- Error: Red border (exception to monochrome if needed, or use Gray-800)
- Disabled: Gray-100 background

#### Dropdown Component
**Structure:**
- Same as Input Component
- Chevron icon (right-aligned)
- Dropdown panel: white background, border, shadow

---

### 5.5 Responsive Breakpoints

| Breakpoint | Min Width | Max Width | Target Devices |
|------------|-----------|-----------|----------------|
| Mobile     | 360px     | 767px     | Phones         |
| Tablet     | 768px     | 1023px    | Tablets        |
| Desktop    | 1024px    | ∞         | Laptops, Monitors |

**Responsive Behaviors:**
- Navigation: Hamburger menu on mobile, full nav on desktop
- Kanban: Vertical stack on mobile, horizontal columns on desktop/tablet
- Dashboard: 1-column layout on mobile, 2-3 column grid on desktop
- Task Detail: Full-screen modal on mobile, side panel (50% width) on desktop

---

## 6. API Specifications

### 6.1 Backend Architecture
The Go backend serves as a static file server and provides the initial task template. It does not handle task state management (handled client-side in localStorage).

**Server Responsibilities:**
1. Serve Svelte SPA (compiled static files)
2. Serve task template JSON on initialization
3. Provide health check endpoint
4. Set appropriate HTTP headers (CORS, CSP, cache control)

---

### 6.2 API Endpoints

#### GET /
**Description:** Serve the Svelte SPA HTML entry point.

**Response:**
- **Content-Type:** `text/html; charset=utf-8`
- **Status:** 200 OK
- **Body:** index.html from Svelte build

**Headers:**
```
Cache-Control: no-cache
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
```

---

#### GET /api/template
**Description:** Fetch the NIS2 audit task template (sections, subsections, tasks).

**Response:**
- **Content-Type:** `application/json; charset=utf-8`
- **Status:** 200 OK
- **Body:**
```json
{
  "version": "1.0.0",
  "last_updated": "2026-02-13T00:00:00Z",
  "sections": [
    {
      "section_title": "Cerințe Organizaționale",
      "subsections": [
        {
          "subsection_title": "Managementul Riscului",
          "tasks": [
            {
              "title": "Documentație Organizațională",
              "description": "Verificarea existenței documentației..."
            }
          ]
        }
      ]
    }
  ]
}
```

**Error Responses:**
- **500 Internal Server Error:** If template file cannot be read
```json
{
  "error": "Failed to load template",
  "message": "Internal server error"
}
```

**Caching:**
- `Cache-Control: public, max-age=3600` (cache for 1 hour)

---

#### GET /api/health
**Description:** Health check endpoint for monitoring.

**Response:**
- **Content-Type:** `application/json`
- **Status:** 200 OK
- **Body:**
```json
{
  "status": "ok",
  "version": "1.0.0",
  "timestamp": "2026-02-13T10:30:00Z"
}
```

---

#### GET /assets/*
**Description:** Serve static assets (JS, CSS, images) from Svelte build.

**Response:**
- **Content-Type:** Varies (application/javascript, text/css, image/png, etc.)
- **Status:** 200 OK
- **Headers:**
```
Cache-Control: public, max-age=31536000, immutable
```

---

### 6.3 Data Flow

#### Initial Load Flow:
1. User navigates to `/`
2. Go server serves `index.html`
3. Browser loads Svelte app JS bundle
4. App checks localStorage for `nis2check_initialized`
5. If not initialized:
   - Fetch `/api/template`
   - Generate UUIDs for all entities
   - Transform and save to localStorage
   - Set `nis2check_initialized = true`
   - Redirect to Dashboard
6. If initialized:
   - Load data from localStorage
   - Render Dashboard

#### State Update Flow (All Client-Side):
1. User updates task status in UI
2. Svelte store updates in-memory state
3. localStorage is updated synchronously
4. All reactive views update automatically (Svelte reactivity)

---

## 7. Storage Requirements

### 7.1 localStorage Capacity Planning

**Browser Limits:**
- Chrome: 10MB
- Firefox: 10MB
- Safari: 5MB (iOS) / 10MB (macOS)

**Estimated Data Size:**
- 1 task: ~500 bytes (including all fields)
- 200 tasks: ~100KB
- Sections/subsections: ~10KB
- Metadata: ~2KB
- **Total:** ~112KB (~1% of available storage)

**Conclusion:** localStorage is sufficient for MVP. No pagination or lazy loading needed.

---

### 7.2 Data Persistence Strategy

**Write Strategy:**
- **Synchronous writes:** All state changes immediately write to localStorage
- **Atomic operations:** Use `try-catch` to handle quota exceeded errors
- **Backup on export:** Users manually export JSON for backup

**Read Strategy:**
- **Lazy loading:** Load from localStorage only on app initialization
- **In-memory cache:** Keep data in Svelte stores during session
- **Invalidation:** Only reload from localStorage on page refresh or explicit reset

**Error Handling:**
- If localStorage write fails (quota exceeded):
  - Display error message: "Spațiul de stocare este plin. Exportați datele și resetați aplicația."
  - Disable further task updates until user resolves
- If localStorage read fails (corrupted data):
  - Display error message: "Datele stocate sunt corupte. Importați un backup sau resetați aplicația."
  - Offer reset button

---

### 7.3 Migration Path to Database (Future)

**Design Considerations for Future Migration:**

1. **Use UUIDs:** All entities use UUIDs (database-agnostic)
2. **Repository Pattern:** Implement storage layer abstraction
   - `StorageAdapter` interface
   - `LocalStorageAdapter` (current)
   - `SQLiteAdapter` (future)
   - `PostgresAdapter` (future)

3. **Schema Compatibility:**
   - localStorage JSON structure maps 1:1 to database tables
   - Minimal changes needed to switch backends

4. **Migration Script:**
   - Export localStorage data as JSON
   - Import JSON into database via migration endpoint
   - User retains all progress

**Future Database Schema (PostgreSQL Example):**
```sql
CREATE TABLE sections (
  id UUID PRIMARY KEY,
  section_title VARCHAR(200) NOT NULL,
  "order" INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE subsections (
  id UUID PRIMARY KEY,
  section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
  subsection_title VARCHAR(200) NOT NULL,
  "order" INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  status VARCHAR(20) NOT NULL CHECK (status IN ('to_do', 'in_progress', 'to_be_reviewed', 'done')),
  section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
  subsection_id UUID REFERENCES subsections(id) ON DELETE CASCADE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  "order" INTEGER
);

CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_section ON tasks(section_id);
CREATE INDEX idx_tasks_subsection ON tasks(subsection_id);
```

---

## 8. Import/Export Specifications

### 8.1 Export Format

**File Naming Convention:**
```
nis2check_export_YYYY-MM-DD_HHmmss.json
Example: nis2check_export_2026-02-13_143045.json
```

**JSON Structure (Pretty-Printed):**
```json
{
  "version": "1.0.0",
  "exported_at": "2026-02-13T14:30:45Z",
  "data": {
    "sections": [
      {
        "id": "uuid",
        "section_title": "string",
        "order": 1
      }
    ],
    "subsections": [
      {
        "id": "uuid",
        "section_id": "uuid",
        "subsection_title": "string",
        "order": 1
      }
    ],
    "tasks": [
      {
        "id": "uuid",
        "title": "string",
        "description": "string",
        "status": "to_do",
        "section_id": "uuid",
        "subsection_id": "uuid",
        "notes": "",
        "created_at": "2026-02-13T10:00:00Z",
        "updated_at": "2026-02-13T14:30:00Z",
        "order": 1
      }
    ],
    "metadata": {
      "initialized_at": "2026-02-13T10:00:00Z",
      "total_tasks": 200,
      "completed_tasks": 78
    }
  }
}
```

**Export Process:**
1. User clicks "Exportă" button
2. App reads all data from localStorage
3. Constructs JSON object with metadata
4. Converts to pretty-printed string (2-space indent)
5. Creates Blob with MIME type `application/json`
6. Triggers browser download with generated filename
7. Logs export action to console

---

### 8.2 Import Format

**Validation Steps:**
1. **File Type Check:** Only accept `.json` files
2. **JSON Parsing:** Attempt to parse as JSON
3. **Schema Validation:**
   - Check `version` field exists and is valid semver
   - Check `data.sections`, `data.subsections`, `data.tasks` are arrays
   - Check all required fields exist in each entity
   - Validate UUIDs, timestamps, enum values
4. **Version Compatibility:**
   - Compare major.minor version with current app version
   - Reject if major version differs
   - Warn if minor version differs
5. **Referential Integrity:**
   - Ensure all `section_id` references exist
   - Ensure all `subsection_id` references exist

**Import Process:**
1. User clicks "Importă" button
2. File picker opens (accept=".json")
3. User selects file
4. Confirmation dialog appears:
   - "Această acțiune va suprascrie toate datele existente. Doriți să continuați?"
   - Buttons: "Anulează" | "Importă"
5. On confirm:
   - Validate imported JSON (show errors if invalid)
   - Clear all localStorage keys with prefix `nis2check_`
   - Write imported data to localStorage
   - Reload page or refresh all views
   - Show success message: "Datele au fost importate cu succes."

**Error Messages:**
| Error Type | Romanian Message |
|------------|------------------|
| Invalid JSON | "Fișierul nu este un JSON valid." |
| Schema mismatch | "Structura fișierului nu este compatibilă." |
| Version incompatible | "Versiunea fișierului importat ({version}) nu este compatibilă cu versiunea aplicației ({app_version})." |
| Missing fields | "Fișierul importat este incomplet. Lipsesc câmpuri obligatorii." |
| Invalid references | "Fișierul conține referințe invalide între entități." |

---

### 8.3 Import/Export UI

**Location:** Settings dropdown in header

**Dropdown Menu:**
```
[⚙ Settings ▼]
  - Exportă Date
  - Importă Date
  - Resetează Aplicația
```

**Import Confirmation Dialog:**
```
┌──────────────────────────────────────┐
│   ⚠ Importare Date                   │
├──────────────────────────────────────┤
│ Această acțiune va suprascrie toate  │
│ datele existente. Doriți să          │
│ continuați?                           │
│                                      │
│         [Anulează] [Importă]         │
└──────────────────────────────────────┘
```

---

## 9. Task Workflow (State Machine)

### 9.1 State Definitions

| State ID | Display Name (RO) | Description | Terminal |
|----------|-------------------|-------------|----------|
| `to_do` | To do | Task not started | No |
| `in_progress` | In progress | Task actively being worked on | No |
| `to_be_reviewed` | To be reviewed | Task completed, awaiting review | No |
| `done` | Done | Task verified and complete | Yes |

### 9.2 State Transitions (MVP: Unrestricted)

**Transition Matrix:**
```
           │ to_do │ in_progress │ to_be_reviewed │ done │
───────────┼───────┼─────────────┼────────────────┼──────┤
to_do      │   -   │      ✓      │        ✓       │  ✓   │
in_progress│   ✓   │      -      │        ✓       │  ✓   │
to_be_rev. │   ✓   │      ✓      │        -       │  ✓   │
done       │   ✓   │      ✓      │        ✓       │  -   │
```

**MVP Behavior:** All transitions allowed (no restrictions).

### 9.3 Future State Transition Rules (Post-MVP)

**Restricted Transitions:**
- `done` → `to_do`: Require admin override or reason
- `to_be_reviewed` → `to_do`: Require rejection notes
- Direct `to_do` → `done`: Warn user (skips review)

**Required Fields:**
- Moving to `to_be_reviewed`: Suggest adding notes
- Moving to `done`: Ensure notes exist or add completion timestamp

**State Change Logging:**
- Track full state transition history (from, to, timestamp, user)
- Display history in task detail view

---

### 9.4 Business Rules

**Current (MVP):**
- Any status can transition to any other status
- No validation or warnings on transitions
- Status changes update `updated_at` timestamp only

**Future:**
- Implement role-based permissions (reviewer can move to done)
- Require notes for backward transitions
- Send notifications on state changes (if multi-user)
- Track time spent in each state (analytics)

---

## 10. Search and Filter Specifications

### 10.1 Search Functionality

**Search Scope:**
- Task `title` field
- Task `description` field
- Task `notes` field

**Search Algorithm:**
1. Tokenize search query by spaces
2. Normalize tokens (lowercase, trim)
3. For each task, create searchable string: `${title} ${description} ${notes}`.toLowerCase()
4. Check if all tokens exist in searchable string (AND logic)
5. Rank results by match location:
   - Title match: 10 points
   - Description match: 5 points
   - Notes match: 2 points
6. Sort by rank descending, then by `updated_at` descending
7. Return top 10 results

**Search Performance:**
- Debounce input: 300ms
- Search execution: <200ms for 200 tasks
- Use client-side search (no backend API needed)

**Search UI:**
- Persistent search bar in header
- Dropdown results overlay
- Keyboard navigation: ↓↑ to navigate results, Enter to select, ESC to close
- Display: task title (highlighted query), section/subsection breadcrumb
- Click result to open task detail view

**Highlighting:**
- Highlight matching query terms in result titles
- Use `<mark>` tag with monochrome background (Gray-200)

**Romanian Diacritics:**
- Search is diacritic-insensitive (optional enhancement)
- "risc" matches "risc" and "rîsc" (normalize during indexing)

---

### 10.2 Filter Functionality

**Filter Dimensions:**
1. **Section:** Single-select dropdown
2. **Subsection:** Single-select dropdown (dependent on section)
3. **Status:** Multi-select checkboxes

**Filter Logic:**
- Filters combine with AND logic
- If no filters selected, show all tasks
- Filters apply to List and Kanban views only (Dashboard shows aggregate data)

**Filter UI (List and Kanban Views):**
```
┌────────────────────────────────────────────────────┐
│ Filtrează:                                         │
│ [Section ▼] [Subsection ▼] [Status ▼] [Resetează] │
└────────────────────────────────────────────────────┘
┌────────────────────────────────────────────────────┐
│ Active: [Cerințe Org. ×] [In progress ×] [Done ×] │
└────────────────────────────────────────────────────┘
```

**Filter Application:**
1. User selects filter value
2. Filter state updates in Svelte store
3. Task list is filtered reactively
4. Filtered count displayed: "Afișare X din Y task-uri"
5. Empty state if no matches: "Niciun task găsit cu filtrele selectate."

**Filter Persistence:**
- Save filter state to `sessionStorage`
- Restore filters on page refresh during same session
- Clear filters on browser close (sessionStorage cleared)

**Section-Subsection Dependency:**
- When no section selected: subsection dropdown disabled
- When section selected: subsection dropdown shows only that section's subsections
- Changing section filter clears subsection filter

**Status Filter (Multi-Select):**
- Checkboxes for: To do, In progress, To be reviewed, Done
- Default: all checked (show all)
- Uncheck to hide tasks with that status

---

### 10.3 Combined Search + Filter

**Behavior:**
- Search and filters can be active simultaneously
- Search narrows results first, then filters apply
- Example: Search "risc" + Filter Section "Măsuri Tehnice" → shows only tasks in Măsuri Tehnice matching "risc"

**Clear All:**
- "Resetează Filtre" button clears filters but preserves search query
- Clearing search input removes search filter but preserves other filters
- "Resetează Tot" button clears both search and filters (if UI space allows)

---

## 11. Technical Architecture

### 11.1 Frontend Architecture (Svelte)

**Directory Structure:**
```
frontend/
├── src/
│   ├── lib/
│   │   ├── components/         # Svelte components
│   │   │   ├── layout/
│   │   │   │   ├── Header.svelte
│   │   │   │   ├── Navigation.svelte
│   │   │   │   └── Footer.svelte
│   │   │   ├── dashboard/
│   │   │   │   ├── MetricCard.svelte
│   │   │   │   ├── ProgressChart.svelte
│   │   │   │   └── StatusDistributionChart.svelte
│   │   │   ├── tasks/
│   │   │   │   ├── TaskCard.svelte
│   │   │   │   ├── TaskDetail.svelte
│   │   │   │   ├── TaskList.svelte
│   │   │   │   └── KanbanColumn.svelte
│   │   │   ├── common/
│   │   │   │   ├── Button.svelte
│   │   │   │   ├── Input.svelte
│   │   │   │   ├── Dropdown.svelte
│   │   │   │   ├── Modal.svelte
│   │   │   │   └── SearchBar.svelte
│   │   ├── stores/             # Svelte stores
│   │   │   ├── tasks.js        # Task state management
│   │   │   ├── sections.js     # Sections/subsections
│   │   │   ├── filters.js      # Filter state
│   │   │   └── ui.js           # UI state (modals, etc.)
│   │   ├── services/           # Business logic
│   │   │   ├── storage.js      # localStorage adapter
│   │   │   ├── template.js     # Template loading
│   │   │   ├── import-export.js
│   │   │   └── search.js       # Search algorithm
│   │   ├── utils/              # Utility functions
│   │   │   ├── uuid.js
│   │   │   ├── validation.js
│   │   │   └── date.js
│   │   └── constants/          # Constants
│   │       ├── statuses.js
│   │       └── routes.js
│   ├── routes/                 # SvelteKit routes
│   │   ├── +layout.svelte      # Root layout
│   │   ├── +page.svelte        # Landing page
│   │   ├── dashboard/
│   │   │   └── +page.svelte
│   │   ├── list/
│   │   │   └── +page.svelte
│   │   └── kanban/
│   │       └── +page.svelte
│   ├── app.html                # HTML template
│   └── app.css                 # Global styles
├── static/                     # Static assets
│   ├── fonts/                  # Noto Sans fonts
│   └── images/
├── package.json
├── svelte.config.js
└── vite.config.js
```

**State Management (Svelte Stores):**

**stores/tasks.js:**
```javascript
import { writable, derived } from 'svelte/store';
import { loadFromStorage, saveToStorage } from '$lib/services/storage';

export const tasks = writable(loadFromStorage('nis2check_tasks') || []);

// Auto-save to localStorage on change
tasks.subscribe(value => {
  saveToStorage('nis2check_tasks', value);
});

// Derived stores
export const tasksByStatus = derived(tasks, $tasks => {
  return {
    to_do: $tasks.filter(t => t.status === 'to_do'),
    in_progress: $tasks.filter(t => t.status === 'in_progress'),
    to_be_reviewed: $tasks.filter(t => t.status === 'to_be_reviewed'),
    done: $tasks.filter(t => t.status === 'done')
  };
});

export const taskStats = derived(tasks, $tasks => {
  return {
    total: $tasks.length,
    completed: $tasks.filter(t => t.status === 'done').length,
    progress: ($tasks.filter(t => t.status === 'done').length / $tasks.length * 100).toFixed(1)
  };
});
```

**Routing (SvelteKit):**
- `/` - Landing page (redirects to `/dashboard` if initialized)
- `/dashboard` - Dashboard view
- `/list` - List view
- `/kanban` - Kanban view

**Component Communication:**
- Parent → Child: Props
- Child → Parent: Events (`dispatch`)
- Global state: Svelte stores

---

### 11.2 Backend Architecture (Go)

**Directory Structure:**
```
backend/
├── cmd/
│   └── server/
│       └── main.go             # Application entry point
├── internal/
│   ├── handlers/
│   │   ├── spa.go              # SPA handler
│   │   ├── template.go         # Template API handler
│   │   └── health.go           # Health check handler
│   ├── middleware/
│   │   ├── logging.go
│   │   ├── cors.go
│   │   └── headers.go          # Security headers
│   ├── config/
│   │   └── config.go           # Configuration loading
│   └── models/
│       └── template.go         # Template data models
├── data/
│   └── audit.json              # NIS2 task template
├── go.mod
└── go.sum
```

**Main Server (main.go):**
```go
package main

import (
    "log"
    "net/http"
    "os"
    "github.com/gorilla/mux"
)

func main() {
    r := mux.NewRouter()

    // API routes
    r.HandleFunc("/api/health", handlers.HealthCheck).Methods("GET")
    r.HandleFunc("/api/template", handlers.GetTemplate).Methods("GET")

    // Static assets
    r.PathPrefix("/assets/").Handler(http.StripPrefix("/assets/",
        http.FileServer(http.Dir("./dist/assets"))))

    // SPA fallback (must be last)
    r.PathPrefix("/").HandlerFunc(handlers.ServeApp)

    // Middleware
    r.Use(middleware.Logging)
    r.Use(middleware.SecurityHeaders)
    r.Use(middleware.CORS)

    port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }

    log.Printf("Server starting on port %s", port)
    log.Fatal(http.ListenAndServe(":"+port, r))
}
```

**Template Handler (template.go):**
```go
package handlers

import (
    "encoding/json"
    "io/ioutil"
    "net/http"
)

func GetTemplate(w http.ResponseWriter, r *http.Request) {
    data, err := ioutil.ReadFile("./data/audit.json")
    if err != nil {
        http.Error(w, "Failed to load template", http.StatusInternalServerError)
        return
    }

    // Set cache headers
    w.Header().Set("Content-Type", "application/json; charset=utf-8")
    w.Header().Set("Cache-Control", "public, max-age=3600")

    w.Write(data)
}
```

---

### 11.3 Deployment Architecture

**Docker Compose (docker-compose.yml):**
```yaml
version: '3.8'

services:
  web:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - PORT=8080
      - ENV=production
    volumes:
      - ./data:/app/data:ro
    restart: unless-stopped
```

**Dockerfile (Multi-Stage Build):**
```dockerfile
# Stage 1: Build Frontend
FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Build Backend
FROM golang:1.26-alpine AS backend-build
WORKDIR /app/backend
COPY backend/go.* ./
RUN go mod download
COPY backend/ ./
RUN CGO_ENABLED=0 GOOS=linux go build -o server ./cmd/server

# Stage 3: Production
FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /app
COPY --from=backend-build /app/backend/server .
COPY --from=frontend-build /app/frontend/dist ./dist
COPY data/ ./data/
EXPOSE 8080
CMD ["./server"]
```

**Deployment Targets:**
- Docker container (local development)
- Docker Compose (production pilot)
- Future: Kubernetes, Cloud Run, or VM deployment

---

## 12. Testing Requirements

### 12.1 Unit Testing

**Frontend (Vitest + Testing Library):**
- Component tests for all reusable components
- Store tests for state management logic
- Service tests for storage, search, import/export
- Target coverage: >70% for business logic

**Example Test (tasks.test.js):**
```javascript
import { describe, it, expect } from 'vitest';
import { get } from 'svelte/store';
import { tasks, tasksByStatus } from '$lib/stores/tasks';

describe('Task Store', () => {
  it('filters tasks by status', () => {
    tasks.set([
      { id: '1', status: 'to_do' },
      { id: '2', status: 'done' }
    ]);

    const byStatus = get(tasksByStatus);
    expect(byStatus.to_do).toHaveLength(1);
    expect(byStatus.done).toHaveLength(1);
  });
});
```

**Backend (Go testing package):**
- Handler tests for all API endpoints
- Middleware tests for CORS, headers, logging
- Template loading tests
- Target coverage: >80%

**Example Test (template_test.go):**
```go
func TestGetTemplate(t *testing.T) {
    req, _ := http.NewRequest("GET", "/api/template", nil)
    rr := httptest.NewRecorder()

    handler := http.HandlerFunc(handlers.GetTemplate)
    handler.ServeHTTP(rr, req)

    if rr.Code != http.StatusOK {
        t.Errorf("Expected status 200, got %d", rr.Code)
    }

    var data map[string]interface{}
    json.Unmarshal(rr.Body.Bytes(), &data)

    if data["version"] == "" {
        t.Error("Template missing version field")
    }
}
```

---

### 12.2 Integration Testing

**End-to-End Tests (Playwright):**
- Test critical user flows:
  1. First-time initialization flow
  2. Task status update flow (List, Kanban, Detail)
  3. Search and filter flow
  4. Export/Import flow
  5. Reset flow

**Example E2E Test (initialization.spec.js):**
```javascript
import { test, expect } from '@playwright/test';

test('first visit shows landing page and initializes app', async ({ page }) => {
  // Clear storage
  await page.context().clearCookies();
  await page.evaluate(() => localStorage.clear());

  await page.goto('/');

  // Should see landing page
  await expect(page.locator('h1')).toContainText('NIS2CHECK');
  await expect(page.locator('button')).toContainText('Începe');

  // Click start button
  await page.click('button:has-text("Începe")');

  // Should redirect to dashboard
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('h1')).toContainText('Tablou de Bord');

  // localStorage should be initialized
  const initialized = await page.evaluate(() =>
    localStorage.getItem('nis2check_initialized')
  );
  expect(initialized).toBe('true');
});
```

**Test Coverage:**
- Run E2E tests on Chrome, Firefox, Safari
- Test on mobile viewport (360x640) and desktop (1920x1080)
- Minimum 80% coverage of critical paths

---

### 12.3 Performance Testing

**Tools:**
- Lighthouse CI (automated performance audits)
- Chrome DevTools Performance profiling
- WebPageTest (real-world network conditions)

**Performance Benchmarks (from NFR-001):**
- Initial load: <2s (measured with Lighthouse)
- Time to Interactive: <3s
- Search execution: <300ms (measure with console.time)
- Filter application: <200ms

**Load Testing:**
- Simulate large datasets (500 tasks) to test performance degradation
- Ensure UI remains responsive with maximum expected data

---

### 12.4 Accessibility Testing

**Tools:**
- axe DevTools (automated a11y checks)
- Lighthouse Accessibility audit
- Manual keyboard navigation testing
- Screen reader testing (NVDA, VoiceOver)

**Test Checklist:**
- [ ] All interactive elements keyboard accessible
- [ ] Focus visible on all elements
- [ ] Color contrast meets WCAG AA
- [ ] Screen reader announces all critical UI changes
- [ ] Forms have proper labels and error messages
- [ ] Skip navigation link present
- [ ] Headings follow logical hierarchy

---

## 13. Development Workflow

### 13.1 Version Control (Git)

**Branching Strategy:**
- `main` - production-ready code
- `develop` - integration branch
- `feature/*` - feature branches
- `bugfix/*` - bug fix branches

**Commit Conventions (Conventional Commits):**
```
feat: add kanban drag-and-drop
fix: resolve localStorage quota error
docs: update API specifications
test: add unit tests for search
refactor: extract task card component
```

---

### 13.2 CI/CD Pipeline

**GitHub Actions Workflow (.github/workflows/ci.yml):**
```yaml
name: CI

on: [push, pull_request]

jobs:
  frontend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '20'
      - run: cd frontend && npm ci
      - run: cd frontend && npm run lint
      - run: cd frontend && npm run test
      - run: cd frontend && npm run build

  backend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-go@v4
        with:
          go-version: '1.26'
      - run: cd backend && go test ./...
      - run: cd backend && go build ./cmd/server

  e2e-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: cd frontend && npm ci
      - run: cd frontend && npx playwright install --with-deps
      - run: docker-compose up -d
      - run: cd frontend && npm run test:e2e
```

---

### 13.3 Local Development Setup

**Prerequisites:**
- Node.js 20+
- Go 1.26+
- Docker & Docker Compose

**Setup Steps:**
1. Clone repository
2. Start backend: `cd backend && go run cmd/server/main.go`
3. Start frontend dev server: `cd frontend && npm install && npm run dev`
4. Access app at http://localhost:5173 (Vite dev server proxies to Go backend)

**Environment Variables:**
```env
# Backend
PORT=8080
ENV=development

# Frontend
VITE_API_URL=http://localhost:8080
```

---

## 14. Open Questions

### Q1: Template Versioning
**Question:** How should template updates be handled when new NIS2 requirements are added?

**Options:**
- A) Manual re-import (user downloads new template, imports)
- B) Automatic merge (app detects new tasks, adds them to existing data)
- C) Version migration scripts

**Recommendation:** Start with (A) for MVP, plan (B) for future.

---

### Q2: Task Completion Evidence
**Question:** Will users need to attach evidence/documents to tasks in future versions?

**Impact:**
- If yes, design notes field to accommodate file references
- Consider localStorage limitations for file storage
- Future database migration must support file uploads

**Recommendation:** Clarify with client; if yes, plan for cloud storage integration (S3, etc.).

---

### Q3: Multi-User Transition
**Question:** What is the timeline for multi-user support, and what authentication method is preferred?

**Impact:**
- Affects data model (add user_id, team_id fields)
- Affects API design (authentication middleware)
- Affects deployment (need database, auth service)

**Recommendation:** Confirm timeline; if <6 months, design with multi-user in mind from start.

---

### Q4: Audit Report Generation
**Question:** Will users need to generate PDF reports summarizing audit progress?

**Impact:**
- Requires PDF generation library (client-side or server-side)
- Defines export format beyond JSON
- May affect dashboard metrics to include

**Recommendation:** Ask client; if yes, prioritize for post-MVP roadmap.

---

### Q5: Offline Support
**Question:** Should the application work fully offline (PWA with service worker)?

**Impact:**
- Requires service worker implementation
- Requires manifest.json for PWA
- Improves resilience but adds complexity

**Recommendation:** Consider for future enhancement; not critical for MVP.

---

## 15. Risks and Considerations

### Risk 1: localStorage Quota Exceeded
**Likelihood:** Low (current data ~100KB, limit ~5MB)
**Impact:** High (app becomes unusable)
**Mitigation:**
- Monitor storage usage, warn user at 80% capacity
- Implement export reminder when approaching limit
- Test with large datasets (500+ tasks)

---

### Risk 2: Browser Compatibility Issues
**Likelihood:** Medium (CSS Grid, modern JS features)
**Impact:** Medium (affects subset of users)
**Mitigation:**
- Use PostCSS/Autoprefixer for CSS compatibility
- Transpile JS to ES2020 target (Vite default)
- Test on specified browsers (Chrome, Firefox, Safari)
- Display unsupported browser warning for IE/old browsers

---

### Risk 3: Data Corruption or Loss
**Likelihood:** Low (localStorage is reliable)
**Impact:** High (user loses all progress)
**Mitigation:**
- Implement frequent export reminders
- Add "Export before reset" warning
- Consider automatic backup to browser IndexedDB as redundancy
- Validate data integrity on load, offer recovery flow

---

### Risk 4: Template Update Conflicts
**Likelihood:** Medium (NIS2 requirements may change)
**Impact:** Medium (existing user data incompatible with new template)
**Mitigation:**
- Version all templates with semver
- Design merge logic for template updates
- Provide migration guide for major version changes

---

### Risk 5: Performance Degradation with Large Datasets
**Likelihood:** Low (expected max ~200 tasks)
**Impact:** Medium (sluggish UI)
**Mitigation:**
- Test with 500+ tasks during development
- Implement virtualization for list view if needed (svelte-virtual-list)
- Optimize search/filter algorithms for O(n) performance

---

### Risk 6: Security Vulnerabilities
**Likelihood:** Medium (XSS, injection attacks)
**Impact:** High (data compromise, malicious code execution)
**Mitigation:**
- Sanitize all user inputs (notes field)
- Implement strict CSP headers
- Regular dependency audits (npm audit, go mod verify)
- Conduct basic penetration testing before launch

---

## 16. Success Metrics

### MVP Launch Criteria
- [ ] All P0 functional requirements implemented
- [ ] All P0 non-functional requirements met
- [ ] Lighthouse Performance score >90
- [ ] Lighthouse Accessibility score >90
- [ ] Zero critical bugs
- [ ] Documentation complete (README, API docs)
- [ ] Docker deployment tested

### Post-Launch Metrics (Future)
- User adoption rate (if tracking added)
- Average tasks completed per user
- Time to complete full audit
- Feature usage analytics (which views are most used)
- Error rates (if logging service integrated)

---

## 17. Appendices

### Appendix A: Romanian Glossary
| English | Romanian |
|---------|----------|
| Audit | Audit |
| Compliance | Conformitate |
| Risk Management | Managementul Riscului |
| Task | Task / Sarcină |
| Section | Secțiune |
| Subsection | Subsecțiune |
| Status | Status |
| Progress | Progres |
| Dashboard | Tablou de Bord |
| To do | De făcut / To do |
| In progress | În progres / In progress |
| To be reviewed | De revizuit / To be reviewed |
| Done | Finalizat / Done |
| Search | Căutare |
| Filter | Filtrare |
| Export | Exportare |
| Import | Importare |
| Reset | Resetare |
| Settings | Setări |
| Cancel | Anulare |
| Save | Salvare |
| Start | Început |

**Note:** Client may prefer keeping some technical terms in English (e.g., "To do", "In progress") for consistency with project management terminology. Confirm preference during design review.

---

### Appendix B: Task Template Structure (Sample)

Based on `/Users/daniel.acsinte/Desktop/nis2check/nis2-data/audit.json`:

**Sections:**
1. Cerințe Organizaționale
2. Măsuri Tehnice de Securitate
3. (Additional sections from full template)

**Subsections (Section 1):**
- Managementul Riscului (6 tasks)
- Politici și Proceduri de Securitate (6 tasks)
- Securitatea Resurselor Umane (5 tasks)

**Total Tasks (estimate from 370 lines):** ~80-120 tasks

---

### Appendix C: Technology Choices Rationale

**Why Go for Backend?**
- Fast, efficient static file serving
- Simple deployment (single binary)
- Excellent HTTP server performance
- Minimal dependencies

**Why Svelte for Frontend?**
- Reactive state management out of the box
- Smaller bundle size vs React/Vue
- Excellent performance (compiles to vanilla JS)
- Modern, developer-friendly syntax

**Why localStorage for MVP?**
- Zero infrastructure cost
- Instant read/write performance
- No server-side complexity
- Suitable for single-user pilot
- Easy migration path to database later

**Why Docker?**
- Consistent deployment across environments
- Easy to scale to cloud platforms
- Simplifies dependency management

---

### Appendix D: Future Enhancements Roadmap

**Phase 2 (Post-MVP):**
- Multi-user authentication (OAuth2, JWT)
- SQLite/PostgreSQL database migration
- Real-time collaboration (WebSockets)
- PDF report generation
- Task comments and @mentions
- File attachments for tasks
- Audit templates for other frameworks (ISO 27001, SOC 2)

**Phase 3 (Advanced Features):**
- AI-powered risk assessment suggestions
- Integration with ticketing systems (Jira, Azure DevOps)
- Automated compliance scoring
- Email notifications and reminders
- Mobile apps (iOS, Android)
- Advanced analytics and dashboards
- White-labeling for consulting firms

---

## Document Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-02-13 | Requirements Engineer | Initial draft |

---

**End of Technical Specification**

---

## Next Steps for Development Team

1. **Review this specification** with stakeholders for approval
2. **Clarify open questions** (Section 14) with client
3. **Set up development environment** (Git repo, CI/CD, Docker)
4. **Create project board** with tasks derived from functional requirements
5. **Design database schema** (if migrating from localStorage sooner than expected)
6. **Create design mockups** (Figma/Sketch) following GCP-inspired design system
7. **Begin sprint planning** with prioritized backlog (P0 → P1 → P2)

**Recommended First Sprint:**
- Set up Go backend with basic routing
- Set up Svelte project with SvelteKit
- Implement landing page (FR-001)
- Implement template loading (FR-003)
- Implement basic Dashboard (FR-002, simplified)

**Estimated MVP Development Time:** 6-8 weeks (2 developers, full-time)
