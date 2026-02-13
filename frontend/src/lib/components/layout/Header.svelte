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
    border: none;
    cursor: pointer;
    padding: var(--space-xs);
    min-width: 44px;
    min-height: 44px;
    align-items: center;
    justify-content: center;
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
    background: none;
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-sm);
    padding: var(--space-xs) var(--space-sm);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    cursor: pointer;
    color: var(--color-black);
    min-height: 36px;
  }

  .settings-btn:hover {
    background: var(--color-gray-100);
  }

  .settings-dropdown {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: var(--space-xs);
    background: var(--color-white);
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    min-width: 200px;
    z-index: 200;
  }

  .dropdown-item {
    display: block;
    width: 100%;
    text-align: left;
    padding: var(--space-sm) var(--space-md);
    background: none;
    border: none;
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    cursor: pointer;
    color: var(--color-black);
  }

  .dropdown-item:hover {
    background: var(--color-gray-100);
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
