<script>
  import { getInitStore } from './lib/stores/init.svelte.js';
  import { getUIStore } from './lib/stores/ui.svelte.js';
  import { getSectionStore } from './lib/stores/sections.svelte.js';
  import { getTaskStore } from './lib/stores/tasks.svelte.js';
  import { exportData, readJsonFile } from './lib/services/importExport.js';
  import { MESSAGES, LABELS } from './lib/constants/i18n.js';
  import * as repository from './lib/repository/storage.js';
  import LandingPage from './lib/components/landing/LandingPage.svelte';
  import AppShell from './lib/components/layout/AppShell.svelte';
  import DashboardPage from './lib/components/dashboard/DashboardPage.svelte';
  import ListPage from './lib/components/list/ListPage.svelte';
  import KanbanPage from './lib/components/kanban/KanbanPage.svelte';
  import TaskDetail from './lib/components/task/TaskDetail.svelte';
  import ConfirmDialog from './lib/components/common/ConfirmDialog.svelte';

  const initStore = getInitStore();
  const ui = getUIStore();
  const sectionStore = getSectionStore();
  const taskStore = getTaskStore();

  // Minimal client-side router
  let currentPath = $state(window.location.pathname);

  function navigate(path) {
    window.history.pushState({}, '', path);
    currentPath = path;
  }

  // Listen for browser back/forward
  window.addEventListener('popstate', () => {
    currentPath = window.location.pathname;
  });

  // Expose navigate globally for components
  window.__navigate = navigate;

  // Redirect initialized users away from landing
  // Redirect non-initialized users to landing
  $effect(() => {
    if (initStore.initialized && currentPath === '/') {
      navigate('/dashboard');
    } else if (!initStore.initialized && currentPath !== '/') {
      navigate('/');
    }
  });

  // Handle export/import/reset events
  $effect(() => {
    const handleExport = async () => {
      try {
        const metadata = await repository.loadMetadata();
        exportData(
          sectionStore.sections,
          sectionStore.subsections,
          taskStore.tasks,
          metadata
        );
        ui.showToast(MESSAGES.exportSuccess);
      } catch (error) {
        console.error('Export failed:', error);
        ui.showToast('Eroare la exportarea datelor.');
      }
    };

    const handleImport = async () => {
      try {
        // Create file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';

        input.onchange = async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;

          try {
            // Finding #19: Show loading state during file processing
            ui.setLoading(true);

            // Read and parse file
            const data = await readJsonFile(file);

            // Validate structure
            if (!data.version || !data.data) {
              ui.setLoading(false);
              ui.showToast(MESSAGES.invalidJsonFile);
              return;
            }

            const { sections, subsections, tasks, metadata } = data.data;
            if (!sections || !subsections || !tasks) {
              ui.setLoading(false);
              ui.showToast(MESSAGES.missingFields);
              return;
            }

            // Clear loading before showing dialog
            ui.setLoading(false);

            // Show confirmation dialog
            ui.showConfirmDialog({
              title: MESSAGES.importConfirmTitle,
              message: MESSAGES.importConfirmMessage,
              confirmLabel: LABELS.import,
              cancelLabel: LABELS.cancel,
              onConfirm: async () => {
                try {
                  // Update stores (now async)
                  await sectionStore.setSections(sections);
                  await sectionStore.setSubsections(subsections);
                  await taskStore.setTasks(tasks);
                  if (metadata) {
                    await repository.saveMetadata(metadata);
                  }
                  ui.showToast(MESSAGES.importSuccess);
                  ui.closeConfirmDialog();
                } catch (error) {
                  console.error('Failed to save imported data:', error);
                  ui.showToast('Eroare la salvarea datelor importate.');
                  ui.closeConfirmDialog();
                }
              },
              onCancel: () => {
                ui.closeConfirmDialog();
              }
            });
          } catch (error) {
            ui.setLoading(false);
            console.error('Import failed:', error);
            if (error.message === 'INVALID_JSON') {
              ui.showToast(MESSAGES.invalidJsonFile);
            } else if (error.message === 'FILE_READ_ERROR') {
              ui.showToast('Eroare la citirea fișierului.');
            } else if (error.message === 'FILE_TOO_LARGE') {
              ui.showToast('Fișierul este prea mare (maxim 5MB).');
            } else {
              ui.showToast('Eroare la importarea datelor.');
            }
          }
        };

        // Trigger file picker
        input.click();
      } catch (error) {
        console.error('Import initialization failed:', error);
        ui.showToast('Eroare la importarea datelor.');
      }
    };

    const handleReset = () => {
      ui.showConfirmDialog({
        title: MESSAGES.resetConfirmTitle,
        message: MESSAGES.resetConfirmMessage,
        confirmLabel: LABELS.reset,
        cancelLabel: LABELS.cancel,
        onConfirm: () => {
          initStore.reset();
          ui.closeConfirmDialog();
          ui.showToast(MESSAGES.resetSuccess);
          // Navigate to welcome page
          navigate('/');
        },
        onCancel: () => {
          ui.closeConfirmDialog();
        }
      });
    };

    // Register event listeners
    window.addEventListener('nis2:export', handleExport);
    window.addEventListener('nis2:import', handleImport);
    window.addEventListener('nis2:reset', handleReset);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('nis2:export', handleExport);
      window.removeEventListener('nis2:import', handleImport);
      window.removeEventListener('nis2:reset', handleReset);
    };
  });
</script>

{#if !initStore.initialized && currentPath === '/'}
  <LandingPage {navigate} />
{:else}
  <AppShell {currentPath} {navigate}>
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

{#if ui.activeTaskId}
  <TaskDetail taskId={ui.activeTaskId} />
{/if}

{#if ui.confirmDialog}
  <ConfirmDialog config={ui.confirmDialog} />
{/if}

{#if ui.toastMessage}
  <div class="toast" role="status" aria-live="polite">
    {ui.toastMessage}
  </div>
{/if}

{#if ui.isLoading}
  <div class="loading-overlay" role="status" aria-live="assertive">
    <div class="spinner"></div>
    <p>Se procesează...</p>
  </div>
{/if}

<style>
  .toast {
    position: fixed;
    bottom: var(--space-lg);
    left: 50%;
    transform: translateX(-50%);
    background: var(--color-black);
    color: var(--color-white);
    padding: var(--space-sm) var(--space-md);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    box-shadow: var(--shadow-md);
    z-index: 1000;
    animation: toast-in 250ms ease;
  }

  @keyframes toast-in {
    from { opacity: 0; transform: translateX(-50%) translateY(10px); }
    to { opacity: 1; transform: translateX(-50%) translateY(0); }
  }

  /* Finding #19: Loading overlay for import operations */
  .loading-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(34, 34, 34, 0.9);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    gap: var(--space-md);
  }

  .loading-overlay p {
    color: var(--color-white);
    font-size: var(--font-size-base);
    margin: 0;
  }

  .spinner {
    width: 48px;
    height: 48px;
    border: 4px solid rgba(242, 242, 242, 0.2);
    border-top-color: var(--color-white);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }
</style>
