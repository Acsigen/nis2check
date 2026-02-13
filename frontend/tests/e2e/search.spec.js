import { test, expect } from '@playwright/test';

/**
 * E2E Test: Search Functionality
 *
 * Tests the search feature including query input, results display,
 * result selection, and task detail modal opening.
 */
test.describe('Search Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Initialize the app
    await page.goto('/');
    const isInitialized = await page.evaluate(() => {
      return localStorage.getItem('nis2check_initialized') === 'true';
    });

    if (!isInitialized) {
      await page.getByRole('button', { name: /Începe/i }).click();
      await page.waitForURL('/dashboard');
    }

    // Go to dashboard where search is available
    await page.goto('/dashboard');
  });

  test('should display search bar in header', async ({ page }) => {
    // Verify search input is visible
    const searchInput = page.locator('[data-testid="search-input"]');
    await expect(searchInput).toBeVisible();

    // Verify placeholder text
    await expect(searchInput).toHaveAttribute('placeholder', /căutare/i);
  });

  test('should show results dropdown when typing query', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type a search query
    await searchInput.fill('sistem');

    // Wait for debounce and results
    await page.waitForTimeout(400);

    // Verify results dropdown appears
    const resultsDropdown = page.locator('[data-testid="search-results"]');
    await expect(resultsDropdown).toBeVisible();
  });

  test('should display matching results', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type a common term
    await searchInput.fill('politică');

    await page.waitForTimeout(400);

    // Verify results exist
    const resultItems = page.locator('[data-testid="search-result-item"]');
    const resultCount = await resultItems.count();
    expect(resultCount).toBeGreaterThan(0);

    // Verify result structure
    const firstResult = resultItems.first();
    await expect(firstResult).toBeVisible();

    // Results should contain the search term (case insensitive)
    const resultText = await firstResult.textContent();
    expect(resultText.toLowerCase()).toContain('politic');
  });

  test('should hide results when query is empty', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type and then clear
    await searchInput.fill('sistem');
    await page.waitForTimeout(400);

    const resultsDropdown = page.locator('[data-testid="search-results"]');
    await expect(resultsDropdown).toBeVisible();

    // Clear the input
    await searchInput.clear();
    await page.waitForTimeout(400);

    // Results should be hidden
    await expect(resultsDropdown).not.toBeVisible();
  });

  test('should show "no results" message for non-matching query', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type a query that won't match anything
    await searchInput.fill('xyzabc123nonexistent');

    await page.waitForTimeout(400);

    // Verify "no results" message
    const noResults = page.locator('[data-testid="search-no-results"]');
    await expect(noResults).toBeVisible();
    await expect(noResults).toContainText(/nu s-au găsit rezultate/i);
  });

  test('should open task detail when clicking a result', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type a search query
    await searchInput.fill('politică');

    await page.waitForTimeout(400);

    // Click the first result
    const firstResult = page.locator('[data-testid="search-result-item"]').first();
    await expect(firstResult).toBeVisible();
    await firstResult.click();

    // Wait for modal to appear
    await page.waitForTimeout(500);

    // Verify task detail modal is visible
    const taskModal = page.locator('[data-testid="task-detail-modal"]');
    await expect(taskModal).toBeVisible();

    // Verify modal has content
    const modalTitle = taskModal.locator('[data-testid="task-title"]');
    await expect(modalTitle).toBeVisible();
  });

  test('should clear results after selecting a result', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type and select
    await searchInput.fill('sistem');
    await page.waitForTimeout(400);

    const firstResult = page.locator('[data-testid="search-result-item"]').first();
    await firstResult.click();

    await page.waitForTimeout(500);

    // Close the modal
    const closeButton = page.locator('[data-testid="modal-close"]');
    await closeButton.click();

    await page.waitForTimeout(300);

    // Verify search input is cleared
    const searchValue = await searchInput.inputValue();
    expect(searchValue).toBe('');

    // Verify results dropdown is hidden
    const resultsDropdown = page.locator('[data-testid="search-results"]');
    await expect(resultsDropdown).not.toBeVisible();
  });

  test('should search across task titles and descriptions', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Search for a term likely in descriptions
    await searchInput.fill('securitate');

    await page.waitForTimeout(400);

    // Get all results
    const resultItems = page.locator('[data-testid="search-result-item"]');
    const resultCount = await resultItems.count();

    expect(resultCount).toBeGreaterThan(0);

    // Verify at least one result contains the term
    let foundMatch = false;
    for (let i = 0; i < resultCount; i++) {
      const resultText = await resultItems.nth(i).textContent();
      if (resultText.toLowerCase().includes('securitate')) {
        foundMatch = true;
        break;
      }
    }
    expect(foundMatch).toBe(true);
  });

  test('should handle special characters in search query', async ({ page }) => {
    const searchInput = page.locator('[data-testid="search-input"]');

    // Type special characters
    await searchInput.fill('system & network');

    await page.waitForTimeout(400);

    // Should not crash, results or no results message should appear
    const resultsDropdown = page.locator('[data-testid="search-results"]');
    const noResults = page.locator('[data-testid="search-no-results"]');

    // Either results exist or "no results" message shows
    const resultsVisible = await resultsDropdown.isVisible();
    const noResultsVisible = await noResults.isVisible();

    expect(resultsVisible || noResultsVisible).toBe(true);
  });
});
