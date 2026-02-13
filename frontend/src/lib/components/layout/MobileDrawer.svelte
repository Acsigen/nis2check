<script>
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { LABELS } from '../../constants/i18n.js';

  let { currentPath, navigate } = $props();

  const ui = getUIStore();

  const navItems = [
    { path: '/dashboard', label: LABELS.dashboard },
    { path: '/list', label: LABELS.listView },
    { path: '/kanban', label: LABELS.kanban }
  ];

  function handleNav(e, path) {
    e.preventDefault();
    ui.closeMobileMenu();
    navigate(path);
  }

  function handleOverlayClick() {
    ui.closeMobileMenu();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      ui.closeMobileMenu();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="drawer-overlay" onclick={handleOverlayClick}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <nav class="drawer" onclick={(e) => e.stopPropagation()} aria-label="Meniu mobil">
    <div class="drawer-header">
      <span class="drawer-title">{LABELS.appTitle}</span>
      <button class="drawer-close" onclick={() => ui.closeMobileMenu()} aria-label="Închide meniu">
        &times;
      </button>
    </div>
    {#each navItems as item}
      <a
        href={item.path}
        class="drawer-link"
        class:active={currentPath === item.path}
        onclick={(e) => handleNav(e, item.path)}
      >
        {item.label}
      </a>
    {/each}
  </nav>
</div>

<style>
  .drawer-overlay {
    position: fixed;
    inset: 0;
    background: rgba(34, 34, 34, 0.5);
    z-index: 500;
    animation: fade-in 200ms ease;
  }

  .drawer {
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
    width: 280px;
    background: var(--color-white);
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
    animation: slide-in 200ms ease;
  }

  .drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-md);
    border-bottom: 1px solid var(--color-gray-100);
  }

  .drawer-title {
    font-weight: 700;
    font-size: var(--font-size-h4);
  }

  .drawer-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    min-width: 44px;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-black);
  }

  .drawer-link {
    padding: var(--space-md);
    font-size: 16px;
    color: var(--color-black);
    text-decoration: none;
    border-bottom: 1px solid var(--color-gray-100);
    min-height: 44px;
    display: flex;
    align-items: center;
  }

  .drawer-link:hover {
    background: var(--color-gray-100);
    text-decoration: none;
  }

  .drawer-link.active {
    font-weight: 500;
    background: var(--color-gray-100);
  }

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slide-in {
    from { transform: translateX(-100%); }
    to { transform: translateX(0); }
  }
</style>
