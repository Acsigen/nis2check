<script>
  import Navigation from './Navigation.svelte';
  import SearchBar from '../common/SearchBar.svelte';
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { LABELS } from '../../constants/i18n.js';

  let { currentPath, navigate } = $props();

  const ui = getUIStore();
  let settingsOpen = $state(false);

  function handleLogoClick(e) {
    e.preventDefault();
    navigate('/dashboard');
  }

  function toggleSettings() {
    settingsOpen = !settingsOpen;
  }

  function closeSettings() {
    settingsOpen = false;
  }
</script>

<header class="header">
  <div class="header-inner">
    <div class="header-left">
      <button class="hamburger" onclick={() => ui.toggleMobileMenu()} aria-label="Meniu">
        <span></span>
        <span></span>
        <span></span>
      </button>
      <a href="/dashboard" class="logo" onclick={handleLogoClick}>
        {LABELS.appTitle}
      </a>
      <Navigation {currentPath} {navigate} />
    </div>

    <div class="header-right">
      <SearchBar />

      <div class="settings-wrapper">
        <button
          class="settings-btn"
          data-testid="settings-button"
          onclick={toggleSettings}
          aria-expanded={settingsOpen}
          aria-label={LABELS.settings}
        >
          {LABELS.settings}
        </button>

        {#if settingsOpen}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div class="settings-dropdown" onmouseleave={closeSettings}>
            <button class="dropdown-item" data-testid="export-button" onclick={() => { closeSettings(); window.dispatchEvent(new CustomEvent('nis2:export')); }}>
              {LABELS.exportData}
            </button>
            <button class="dropdown-item" data-testid="import-button" onclick={() => { closeSettings(); window.dispatchEvent(new CustomEvent('nis2:import')); }}>
              {LABELS.importData}
            </button>
            <hr class="dropdown-divider" />
            <button class="dropdown-item dropdown-item--danger" data-testid="reset-button" onclick={() => { closeSettings(); window.dispatchEvent(new CustomEvent('nis2:reset')); }}>
              {LABELS.resetApp}
            </button>
          </div>
        {/if}
      </div>
    </div>
  </div>
</header>

<style>
  .header {
    background: var(--color-white);
    border-bottom: 1px solid var(--color-gray-100);
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .header-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    max-width: 1280px;
    margin: 0 auto;
    padding: var(--space-sm) var(--space-lg);
    gap: var(--space-md);
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: var(--space-lg);
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: var(--space-md);
  }

  .logo {
    font-size: var(--font-size-h3);
    font-weight: 700;
    text-decoration: none;
    color: var(--color-black);
    white-space: nowrap;
  }

  .hamburger {
    display: none;
    flex-direction: column;
    gap: 4px;
    background: none;
    border: 1px solid transparent;
    border-radius: var(--radius-sm);
    cursor: pointer;
    padding: var(--space-xs);
    min-width: 44px;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    transition: var(--transition-color);
  }

  .hamburger:hover {
    background: var(--color-gray-100);
    border-color: var(--color-gray-200);
  }

  .hamburger span {
    display: block;
    width: 20px;
    height: 2px;
    background: var(--color-black);
    border-radius: 1px;
  }

  .settings-wrapper {
    position: relative;
  }

  .settings-btn {
    background: var(--color-white);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    padding: var(--space-xs) var(--space-md);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    font-weight: 500;
    cursor: pointer;
    color: var(--color-gray-800);
    min-height: 36px;
    box-shadow: var(--elevation-1);
    transition: var(--transition-shadow), var(--transition-color);
    letter-spacing: 0.25px;
  }

  .settings-btn:hover {
    background: var(--color-gray-50);
    border-color: var(--color-gray-300);
    box-shadow: var(--elevation-2);
    color: var(--color-black);
  }

  .settings-btn:active {
    background: var(--color-gray-100);
    box-shadow: var(--elevation-0);
  }

  .settings-btn[aria-expanded="true"] {
    background: var(--color-gray-100);
    border-color: var(--color-black);
    box-shadow: var(--elevation-0);
  }

  .settings-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 4px;
    background: var(--color-white);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-md);
    box-shadow: var(--elevation-4);
    min-width: 200px;
    z-index: 200;
    animation: dropdown-appear 150ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .dropdown-item {
    display: block;
    width: 100%;
    text-align: left;
    padding: 10px var(--space-md);
    background: none;
    border: none;
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    cursor: pointer;
    color: var(--color-gray-800);
    transition: var(--transition-color);
    border-radius: var(--radius-sm);
    margin: 4px;
  }

  .dropdown-item:hover {
    background: var(--color-gray-100);
    color: var(--color-black);
  }

  .dropdown-item--danger {
    color: #d32f2f;
  }

  .dropdown-divider {
    border: none;
    border-top: 1px solid var(--color-gray-100);
    margin: 0;
  }

  @media (max-width: 767px) {
    .hamburger {
      display: flex;
    }

    .header-inner {
      padding: var(--space-sm) var(--space-md);
    }
  }
</style>
