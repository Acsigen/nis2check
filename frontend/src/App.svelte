<script>
  import { getInitStore } from './lib/stores/init.svelte.js';
  import { getUIStore } from './lib/stores/ui.svelte.js';
  import LandingPage from './lib/components/landing/LandingPage.svelte';
  import AppShell from './lib/components/layout/AppShell.svelte';
  import DashboardPage from './lib/components/dashboard/DashboardPage.svelte';
  import ListPage from './lib/components/list/ListPage.svelte';
  import KanbanPage from './lib/components/kanban/KanbanPage.svelte';
  import TaskDetail from './lib/components/task/TaskDetail.svelte';
  import ConfirmDialog from './lib/components/common/ConfirmDialog.svelte';

  const initStore = getInitStore();
  const ui = getUIStore();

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
  $effect(() => {
    if (initStore.initialized && currentPath === '/') {
      navigate('/dashboard');
    }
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
</style>
