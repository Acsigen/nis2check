import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

/**
 * E2E Test: Export and Import Functionality
 *
 * Tests the data backup and restore features, including:
 * - Exporting data to JSON file
 * - Resetting the application
 * - Importing data from file
 * - Verifying data integrity after import
 */
test.describe('Export and Import Functionality', () => {
  const downloadsPath = path.join(process.cwd(), 'test-results', 'downloads');

  test.beforeEach(async ({ page }) => {
    // Ensure downloads directory exists
    if (!fs.existsSync(downloadsPath)) {
      fs.mkdirSync(downloadsPath, { recursive: true });
    }

    // Initialize the app
    await page.goto('/');
    const isInitialized = await page.evaluate(() => {
      return localStorage.getItem('nis2check_initialized') === 'true';
    });

    if (!isInitialized) {
      await page.getByRole('button', { name: /Începe/i }).click();
      await page.waitForURL('/dashboard');
    }

    await page.goto('/dashboard');
  });

  test('should export data to JSON file', async ({ page }) => {
    // Open settings or menu (assuming there's a settings button)
    const settingsButton = page.locator('[data-testid="settings-button"]');
    await settingsButton.click();

    // Wait for settings menu
    await page.waitForTimeout(300);

    // Click export button
    const downloadPromise = page.waitForEvent('download');
    const exportButton = page.locator('[data-testid="export-button"]');
    await exportButton.click();

    // Wait for download
    const download = await downloadPromise;

    // Verify download filename
    expect(download.suggestedFilename()).toMatch(/nis2check-backup-\d{4}-\d{2}-\d{2}\.json/);

    // Save download to verify content
    const downloadPath = path.join(downloadsPath, download.suggestedFilename());
    await download.saveAs(downloadPath);

    // Verify file exists and has valid JSON
    expect(fs.existsSync(downloadPath)).toBe(true);

    const fileContent = fs.readFileSync(downloadPath, 'utf-8');
    const exportedData = JSON.parse(fileContent);

    // Verify exported data structure
    expect(exportedData).toHaveProperty('tasks');
    expect(exportedData).toHaveProperty('sections');
    expect(exportedData).toHaveProperty('subsections');
    expect(exportedData).toHaveProperty('metadata');
    expect(exportedData).toHaveProperty('exportDate');

    expect(Array.isArray(exportedData.tasks)).toBe(true);
    expect(exportedData.tasks.length).toBeGreaterThan(0);
  });

  test('should reset application and return to landing page', async ({ page }) => {
    // Open settings
    const settingsButton = page.locator('[data-testid="settings-button"]');
    await settingsButton.click();

    await page.waitForTimeout(300);

    // Click reset button
    const resetButton = page.locator('[data-testid="reset-button"]');
    await resetButton.click();

    // Confirm in dialog
    const confirmButton = page.locator('[data-testid="confirm-dialog-confirm"]');
    await confirmButton.click();

    // Wait for reset to complete
    await page.waitForTimeout(500);

    // Should redirect to landing page
    await page.waitForURL('/');

    // Verify landing page is displayed
    await expect(page.getByRole('heading', { name: /NIS2Check/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Începe/i })).toBeVisible();

    // Verify localStorage is cleared
    const isInitialized = await page.evaluate(() => {
      return localStorage.getItem('nis2check_initialized');
    });
    expect(isInitialized).toBeNull();
  });

  test('should import data from JSON file', async ({ page, context }) => {
    // First, get current data for comparison
    const originalData = await page.evaluate(() => {
      return {
        tasks: JSON.parse(localStorage.getItem('nis2check_tasks') || '[]'),
        sections: JSON.parse(localStorage.getItem('nis2check_sections') || '[]'),
        metadata: JSON.parse(localStorage.getItem('nis2check_metadata') || '{}')
      };
    });

    // Modify a task to make the test more obvious
    await page.goto('/list');
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    const firstTask = page.locator('[data-testid="task-row"]').first();
    const statusDropdown = firstTask.locator('[data-testid="status-dropdown"]');
    await statusDropdown.click();
    await page.getByRole('option', { name: /În lucru/i }).click();
    await page.waitForTimeout(500);

    // Export the modified data
    await page.goto('/dashboard');
    const settingsButton = page.locator('[data-testid="settings-button"]');
    await settingsButton.click();
    await page.waitForTimeout(300);

    const downloadPromise = page.waitForEvent('download');
    const exportButton = page.locator('[data-testid="export-button"]');
    await exportButton.click();

    const download = await downloadPromise;
    const downloadPath = path.join(downloadsPath, download.suggestedFilename());
    await download.saveAs(downloadPath);

    // Reset the app
    const resetButton = page.locator('[data-testid="reset-button"]');
    await resetButton.click();
    const confirmButton = page.locator('[data-testid="confirm-dialog-confirm"]');
    await confirmButton.click();
    await page.waitForURL('/');

    // Now import the file
    await page.getByRole('button', { name: /Începe/i }).click();
    await page.waitForURL('/dashboard');

    // Open settings and click import
    await settingsButton.click();
    await page.waitForTimeout(300);

    // Set up file chooser listener
    const fileChooserPromise = page.waitForEvent('filechooser');
    const importButton = page.locator('[data-testid="import-button"]');
    await importButton.click();

    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(downloadPath);

    // Wait for import to complete
    await page.waitForTimeout(1000);

    // Verify data was imported
    const importedData = await page.evaluate(() => {
      return {
        tasks: JSON.parse(localStorage.getItem('nis2check_tasks') || '[]'),
        sections: JSON.parse(localStorage.getItem('nis2check_sections') || '[]'),
        metadata: JSON.parse(localStorage.getItem('nis2check_metadata') || '{}')
      };
    });

    expect(importedData.tasks.length).toBe(originalData.tasks.length);
    expect(importedData.sections.length).toBe(originalData.sections.length);
  });

  test('should preserve task statuses after export/import cycle', async ({ page }) => {
    // Go to list and get task IDs and statuses
    await page.goto('/list');
    await page.waitForSelector('[data-testid="task-row"]', { timeout: 5000 });

    const taskDataBefore = await page.evaluate(() => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      return tasks.slice(0, 5).map(t => ({ id: t.id, status: t.status, title: t.title }));
    });

    // Export
    await page.goto('/dashboard');
    const settingsButton = page.locator('[data-testid="settings-button"]');
    await settingsButton.click();
    await page.waitForTimeout(300);

    const downloadPromise = page.waitForEvent('download');
    const exportButton = page.locator('[data-testid="export-button"]');
    await exportButton.click();

    const download = await downloadPromise;
    const downloadPath = path.join(downloadsPath, download.suggestedFilename());
    await download.saveAs(downloadPath);

    // Reset
    const resetButton = page.locator('[data-testid="reset-button"]');
    await resetButton.click();
    const confirmButton = page.locator('[data-testid="confirm-dialog-confirm"]');
    await confirmButton.click();
    await page.waitForURL('/');

    // Import
    await page.getByRole('button', { name: /Începe/i }).click();
    await page.waitForURL('/dashboard');

    await settingsButton.click();
    await page.waitForTimeout(300);

    const fileChooserPromise = page.waitForEvent('filechooser');
    const importButton = page.locator('[data-testid="import-button"]');
    await importButton.click();

    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(downloadPath);

    await page.waitForTimeout(1000);

    // Verify task statuses match
    const taskDataAfter = await page.evaluate(() => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      return tasks.slice(0, 5).map(t => ({ id: t.id, status: t.status, title: t.title }));
    });

    for (let i = 0; i < taskDataBefore.length; i++) {
      const before = taskDataBefore[i];
      const after = taskDataAfter.find(t => t.id === before.id);

      expect(after).toBeDefined();
      expect(after.status).toBe(before.status);
      expect(after.title).toBe(before.title);
    }
  });

  test('should handle invalid import file gracefully', async ({ page }) => {
    // Create an invalid JSON file
    const invalidFilePath = path.join(downloadsPath, 'invalid.json');
    fs.writeFileSync(invalidFilePath, '{invalid json content');

    await page.goto('/dashboard');
    const settingsButton = page.locator('[data-testid="settings-button"]');
    await settingsButton.click();
    await page.waitForTimeout(300);

    // Try to import invalid file
    const fileChooserPromise = page.waitForEvent('filechooser');
    const importButton = page.locator('[data-testid="import-button"]');
    await importButton.click();

    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(invalidFilePath);

    await page.waitForTimeout(500);

    // Should show error toast
    const toast = page.locator('.toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText(/eroare/i);

    // Data should remain intact
    const tasksStillExist = await page.evaluate(() => {
      const tasks = JSON.parse(localStorage.getItem('nis2check_tasks') || '[]');
      return tasks.length > 0;
    });
    expect(tasksStillExist).toBe(true);
  });
});
