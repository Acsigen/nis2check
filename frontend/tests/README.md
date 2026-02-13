# NIS2CHECK Frontend Tests

This directory contains all frontend tests for the NIS2CHECK application.

## Test Structure

```
tests/
├── e2e/                      # End-to-end tests (Playwright)
│   ├── initialization.spec.js
│   ├── task-status-update.spec.js
│   ├── kanban-drag-drop.spec.js
│   ├── search.spec.js
│   └── export-import.spec.js
├── constants/                # Unit tests for constants
├── repository/               # Unit tests for localStorage repository
├── services/                 # Unit tests for service layer
└── utils/                    # Unit tests for utility functions
```

## Running Tests

### Unit Tests

Run all unit tests with Vitest:

```bash
npm test
```

Run unit tests in watch mode:

```bash
npm run test:watch
```

### E2E Tests

E2E tests require the application to be running. Make sure the dev server is started before running E2E tests.

Run all E2E tests:

```bash
npm run test:e2e
```

Run E2E tests in headed mode (with browser visible):

```bash
npx playwright test --headed
```

Run a specific E2E test file:

```bash
npx playwright test initialization.spec.js
```

Run E2E tests in debug mode:

```bash
npx playwright test --debug
```

## Test Coverage

### Unit Tests (65 total)
- Constants: 5 tests
- Date utilities: 10 tests
- Debounce utility: 2 tests
- UUID utility: 5 tests
- Storage repository: 13 tests
- Search service: 9 tests
- Template service: 11 tests
- Validation service: 10 tests

### E2E Tests (5 critical flows)
- **Initialization**: First visit flow, landing page, initialization, and redirect
- **Task Status Update**: Status changes and persistence across reloads
- **Kanban Drag & Drop**: Card dragging, column updates, and state persistence
- **Search**: Query input, results display, and task detail opening
- **Export/Import**: Data backup, app reset, and data restoration

## Test Configuration

### Vitest (Unit Tests)
- Environment: jsdom
- Global test utilities enabled
- Setup file: `vitest.setup.js` (provides localStorage mocks)

### Playwright (E2E Tests)
- Base URL: http://localhost:8080
- Browsers: Chromium (desktop & mobile), Firefox, WebKit
- Viewports: 1280x720 (desktop), 360x640 (mobile)
- Auto-starts dev server if not running

## Writing Tests

### Unit Tests

Unit tests use Vitest and follow standard patterns:

```javascript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Component name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  it('should do something', () => {
    // Test implementation
    expect(result).toBe(expected);
  });
});
```

### E2E Tests

E2E tests use Playwright and test user interactions:

```javascript
import { test, expect } from '@playwright/test';

test.describe('Feature name', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Setup
  });

  test('should interact with UI', async ({ page }) => {
    await page.getByRole('button', { name: /text/i }).click();
    await expect(page.locator('[data-testid="element"]')).toBeVisible();
  });
});
```

### Data Test IDs

Components use `data-testid` attributes for E2E test selectors:

- `task-row` - Task rows in list view
- `kanban-card` - Cards in kanban board
- `kanban-column` - Kanban columns
- `search-input` - Search input field
- `search-results` - Search results dropdown
- `task-detail-modal` - Task detail modal
- `settings-button` - Settings dropdown button
- `export-button`, `import-button`, `reset-button` - Settings actions
- `metric-completed` - Completed tasks metric

## Test Automation Integration

Tests can run in automated environments (local or remote). The Playwright configuration automatically:
- Uses headless mode in automation
- Retries failed tests
- Captures traces and screenshots on failure
- Runs tests sequentially to avoid conflicts

## Troubleshooting

### localStorage is not defined

If you see this error in unit tests, ensure:
1. `vitest.setup.js` exists and provides localStorage mock
2. `vite.config.js` includes `setupFiles: ['./vitest.setup.js']`

### E2E tests timeout

If E2E tests timeout:
1. Ensure dev server is running on port 8080
2. Check that the application initializes properly
3. Increase timeout in individual tests if needed

### Drag and drop tests fail

Drag and drop tests use mouse events. If they fail:
1. Ensure Kanban view renders properly
2. Check that cards have `draggable="true"`
3. Verify drop handlers are attached to columns

## Notes

- All E2E tests are configured to run against Chromium, Firefox, and WebKit
- Tests automatically clear localStorage before each test to ensure clean state
- Export/import tests create temporary files in `test-results/downloads/`
- Search tests rely on the default NIS2 audit template data
