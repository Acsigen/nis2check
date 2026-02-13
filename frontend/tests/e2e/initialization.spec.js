import { test, expect } from '@playwright/test';

/**
 * E2E Test: First Visit Flow
 *
 * Tests the initial user experience when visiting the application
 * for the first time, including landing page display, initialization,
 * and redirect to dashboard.
 */
test.describe('First Visit Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage to simulate first visit
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.clear();
    });
  });

  test('should display landing page on first visit', async ({ page }) => {
    await page.goto('/');

    // Verify landing page is displayed
    await expect(page.getByRole('heading', { name: /NIS2Check/i })).toBeVisible();
    await expect(page.getByText(/instrument de audit/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Începe/i })).toBeVisible();
  });

  test('should initialize app and redirect to dashboard', async ({ page }) => {
    await page.goto('/');

    // Click the "Începe" (Start) button
    await page.getByRole('button', { name: /Începe/i }).click();

    // Wait for navigation to dashboard
    await page.waitForURL('/dashboard');

    // Verify we're on the dashboard
    await expect(page).toHaveURL('/dashboard');

    // Verify dashboard content is visible
    await expect(page.getByRole('heading', { name: /Dashboard/i })).toBeVisible();

    // Verify localStorage has been initialized
    const isInitialized = await page.evaluate(() => {
      return localStorage.getItem('nis2check_initialized') === 'true';
    });
    expect(isInitialized).toBe(true);

    // Verify tasks have been loaded
    const tasksData = await page.evaluate(() => {
      const tasks = localStorage.getItem('nis2check_tasks');
      return tasks ? JSON.parse(tasks) : [];
    });
    expect(tasksData.length).toBeGreaterThan(0);
  });

  test('should not show landing page on subsequent visits', async ({ page }) => {
    // Initialize the app first
    await page.goto('/');
    await page.getByRole('button', { name: /Începe/i }).click();
    await page.waitForURL('/dashboard');

    // Navigate back to root
    await page.goto('/');

    // Should redirect to dashboard immediately
    await page.waitForURL('/dashboard');
    await expect(page).toHaveURL('/dashboard');

    // Landing page should not be visible
    await expect(page.getByRole('button', { name: /Începe/i })).not.toBeVisible();
  });

  test('should initialize with correct metadata', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Începe/i }).click();
    await page.waitForURL('/dashboard');

    // Verify metadata has been set
    const metadata = await page.evaluate(() => {
      const meta = localStorage.getItem('nis2check_metadata');
      return meta ? JSON.parse(meta) : null;
    });

    expect(metadata).not.toBeNull();
    expect(metadata).toHaveProperty('total_tasks');
    expect(metadata).toHaveProperty('completed_tasks');
    expect(typeof metadata.total_tasks).toBe('number');
    expect(metadata.total_tasks).toBeGreaterThan(0);
  });
});
