import { test, expect } from '@playwright/test';

/**
 * E2E Test: Kanban Drag and Drop
 *
 * Tests the Kanban board drag-and-drop functionality, including
 * visual feedback, status updates, and column count updates.
 */
test.describe('Kanban Drag and Drop', () => {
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

    // Navigate to Kanban view
    await page.goto('/kanban');
  });

  test('should display kanban board with columns', async ({ page }) => {
    // Wait for kanban board to load
    await page.waitForSelector('[data-testid="kanban-column"]', { timeout: 5000 });

    // Verify all status columns exist
    const columns = page.locator('[data-testid="kanban-column"]');
    const columnCount = await columns.count();
    expect(columnCount).toBeGreaterThanOrEqual(3); // At least: to_do, in_progress, done

    // Verify column headers
    await expect(page.getByText('De făcut')).toBeVisible();
    await expect(page.getByText('În lucru')).toBeVisible();
    await expect(page.getByText('Finalizat')).toBeVisible();
  });

  test('should display cards in columns', async ({ page }) => {
    // Wait for cards to load
    await page.waitForSelector('[data-testid="kanban-card"]', { timeout: 5000 });

    // Verify cards are visible
    const cards = page.locator('[data-testid="kanban-card"]');
    const cardCount = await cards.count();
    expect(cardCount).toBeGreaterThan(0);
  });

  test('should show column counts', async ({ page }) => {
    // Wait for columns to load
    await page.waitForSelector('[data-testid="kanban-column"]', { timeout: 5000 });

    // Get "De făcut" column
    const todoColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'De făcut' });
    await expect(todoColumn).toBeVisible();

    // Verify count badge exists
    const countBadge = todoColumn.locator('[data-testid="column-count"]');
    await expect(countBadge).toBeVisible();

    const countText = await countBadge.textContent();
    expect(parseInt(countText)).toBeGreaterThanOrEqual(0);
  });

  test('should drag card from "To Do" to "In Progress"', async ({ page }) => {
    // Wait for kanban board to fully load
    await page.waitForSelector('[data-testid="kanban-card"]', { timeout: 5000 });

    // Find a card in "De făcut" column
    const todoColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'De făcut' });
    const todoCards = todoColumn.locator('[data-testid="kanban-card"]');
    const todoCardCount = await todoCards.count();

    if (todoCardCount === 0) {
      test.skip('No cards in "To Do" column to test drag and drop');
    }

    // Get the first card's ID
    const firstCard = todoCards.first();
    const cardId = await firstCard.getAttribute('data-task-id');
    const cardTitle = await firstCard.locator('[data-testid="card-title"]').textContent();

    // Get "În lucru" column
    const inProgressColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'În lucru' });

    // Perform drag and drop
    const cardBoundingBox = await firstCard.boundingBox();
    const columnBoundingBox = await inProgressColumn.boundingBox();

    await page.mouse.move(
      cardBoundingBox.x + cardBoundingBox.width / 2,
      cardBoundingBox.y + cardBoundingBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      columnBoundingBox.x + columnBoundingBox.width / 2,
      columnBoundingBox.y + 100,
      { steps: 10 }
    );
    await page.mouse.up();

    // Wait for state update
    await page.waitForTimeout(500);

    // Verify card moved to "În lucru" column
    const cardInNewColumn = inProgressColumn.locator(`[data-task-id="${cardId}"]`);
    await expect(cardInNewColumn).toBeVisible();

    // Verify card title matches
    const newColumnCardTitle = await cardInNewColumn.locator('[data-testid="card-title"]').textContent();
    expect(newColumnCardTitle).toBe(cardTitle);
  });

  test('should update column counts after drag', async ({ page }) => {
    // Wait for kanban board to load
    await page.waitForSelector('[data-testid="kanban-card"]', { timeout: 5000 });

    const todoColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'De făcut' });
    const inProgressColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'În lucru' });

    // Get initial counts
    const initialTodoCount = parseInt(await todoColumn.locator('[data-testid="column-count"]').textContent());
    const initialInProgressCount = parseInt(await inProgressColumn.locator('[data-testid="column-count"]').textContent());

    if (initialTodoCount === 0) {
      test.skip('No cards in "To Do" column to test count update');
    }

    // Drag a card from "De făcut" to "În lucru"
    const firstCard = todoColumn.locator('[data-testid="kanban-card"]').first();
    const cardBoundingBox = await firstCard.boundingBox();
    const columnBoundingBox = await inProgressColumn.boundingBox();

    await page.mouse.move(
      cardBoundingBox.x + cardBoundingBox.width / 2,
      cardBoundingBox.y + cardBoundingBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      columnBoundingBox.x + columnBoundingBox.width / 2,
      columnBoundingBox.y + 100,
      { steps: 10 }
    );
    await page.mouse.up();

    await page.waitForTimeout(500);

    // Verify counts updated
    const newTodoCount = parseInt(await todoColumn.locator('[data-testid="column-count"]').textContent());
    const newInProgressCount = parseInt(await inProgressColumn.locator('[data-testid="column-count"]').textContent());

    expect(newTodoCount).toBe(initialTodoCount - 1);
    expect(newInProgressCount).toBe(initialInProgressCount + 1);
  });

  test('should persist drag changes to localStorage', async ({ page }) => {
    // Wait for kanban board to load
    await page.waitForSelector('[data-testid="kanban-card"]', { timeout: 5000 });

    const todoColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'De făcut' });
    const todoCards = todoColumn.locator('[data-testid="kanban-card"]');

    if ((await todoCards.count()) === 0) {
      test.skip('No cards in "To Do" column to test persistence');
    }

    // Get card ID
    const firstCard = todoCards.first();
    const cardId = await firstCard.getAttribute('data-task-id');

    // Drag to "În lucru"
    const inProgressColumn = page.locator('[data-testid="kanban-column"]').filter({ hasText: 'În lucru' });
    const cardBoundingBox = await firstCard.boundingBox();
    const columnBoundingBox = await inProgressColumn.boundingBox();

    await page.mouse.move(
      cardBoundingBox.x + cardBoundingBox.width / 2,
      cardBoundingBox.y + cardBoundingBox.height / 2
    );
    await page.mouse.down();
    await page.mouse.move(
      columnBoundingBox.x + columnBoundingBox.width / 2,
      columnBoundingBox.y + 100,
      { steps: 10 }
    );
    await page.mouse.up();

    await page.waitForTimeout(500);

    // Check localStorage
    const taskStatus = await page.evaluate((id) => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      const task = tasks.find(t => t.id === id);
      return task ? task.status : null;
    }, cardId);

    expect(taskStatus).toBe('in_progress');
  });
});
