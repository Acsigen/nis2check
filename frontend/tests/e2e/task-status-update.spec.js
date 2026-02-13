import { test, expect } from '@playwright/test';

/**
 * E2E Test: Task Status Update and Persistence
 *
 * Tests that task status changes are properly saved to localStorage
 * and persist across page reloads.
 */
test.describe('Task Status Update and Persistence', () => {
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

    // Navigate to List view
    await page.goto('/list');
  });

  test('should update task status via dropdown', async ({ page }) => {
    // Wait for tasks to load
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    // Find the first task row
    const firstTask = page.locator('[data-testid="task-row"]').first();
    await expect(firstTask).toBeVisible();

    // Get the task's current status
    const initialStatus = await firstTask.getAttribute('data-status');

    // Open the status dropdown
    const statusDropdown = firstTask.locator('[data-testid="status-dropdown"]');
    await statusDropdown.click();

    // Select a different status
    const newStatus = initialStatus === 'to_do' ? 'in_progress' : 'to_do';
    await page.getByRole('option', { name: new RegExp(newStatus === 'to_do' ? 'De făcut' : 'În lucru', 'i') }).click();

    // Wait for UI to update
    await page.waitForTimeout(500);

    // Verify the status has changed in the UI
    const updatedStatus = await firstTask.getAttribute('data-status');
    expect(updatedStatus).toBe(newStatus);
  });

  test('should persist status change after page reload', async ({ page }) => {
    // Wait for tasks to load
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    // Get the first task and its ID
    const firstTask = page.locator('[data-testid="task-row"]').first();
    const taskId = await firstTask.getAttribute('data-task-id');

    // Get initial status
    const initialStatus = await firstTask.getAttribute('data-status');

    // Change the status
    const statusDropdown = firstTask.locator('[data-testid="status-dropdown"]');
    await statusDropdown.click();

    const newStatus = initialStatus === 'to_do' ? 'in_progress' : 'to_do';
    await page.getByRole('option', { name: new RegExp(newStatus === 'to_do' ? 'De făcut' : 'În lucru', 'i') }).click();

    await page.waitForTimeout(500);

    // Reload the page
    await page.reload();

    // Wait for tasks to reload
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    // Find the same task by ID
    const reloadedTask = page.locator(`[data-task-id="${taskId}"]`);
    await expect(reloadedTask).toBeVisible();

    // Verify the status persisted
    const persistedStatus = await reloadedTask.getAttribute('data-status');
    expect(persistedStatus).toBe(newStatus);
  });

  test('should update localStorage when status changes', async ({ page }) => {
    // Wait for tasks to load
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    // Get the first task
    const firstTask = page.locator('[data-testid="task-row"]').first();
    const taskId = await firstTask.getAttribute('data-task-id');

    // Get initial status from localStorage
    const initialTaskData = await page.evaluate((id) => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      return tasks.find(t => t.id === id);
    }, taskId);

    // Change the status
    const statusDropdown = firstTask.locator('[data-testid="status-dropdown"]');
    await statusDropdown.click();

    const newStatus = initialTaskData.status === 'to_do' ? 'in_progress' : 'to_do';
    await page.getByRole('option', { name: new RegExp(newStatus === 'to_do' ? 'De făcut' : 'În lucru', 'i') }).click();

    await page.waitForTimeout(500);

    // Verify localStorage has been updated
    const updatedTaskData = await page.evaluate((id) => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      return tasks.find(t => t.id === id);
    }, taskId);

    expect(updatedTaskData.status).toBe(newStatus);
    expect(updatedTaskData.status).not.toBe(initialTaskData.status);
  });

  test('should update metrics when status changes to completed', async ({ page }) => {
    // Navigate to dashboard to get initial metrics
    await page.goto('/dashboard');
    await page.waitForSelector('[data-testid="metric-completed"]', { timeout: 5000 });

    const initialCompleted = await page.locator('[data-testid="metric-completed"]').textContent();
    const initialCompletedCount = parseInt(initialCompleted.match(/\d+/)[0]);

    // Go to list view and change a task to completed
    await page.goto('/list');
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    // Find a task that's not completed
    const notCompletedTask = page.locator('[data-testid="task-row"][data-status="to_do"]').first();
    await expect(notCompletedTask).toBeVisible();

    // Change it to completed
    const statusDropdown = notCompletedTask.locator('[data-testid="status-dropdown"]');
    await statusDropdown.click();
    await page.getByRole('option', { name: /Finalizat/i }).click();

    await page.waitForTimeout(500);

    // Go back to dashboard and verify metrics updated
    await page.goto('/dashboard');
    await page.waitForSelector('[data-testid="metric-completed"]', { timeout: 5000 });

    const updatedCompleted = await page.locator('[data-testid="metric-completed"]').textContent();
    const updatedCompletedCount = parseInt(updatedCompleted.match(/\d+/)[0]);

    expect(updatedCompletedCount).toBe(initialCompletedCount + 1);
  });
});
