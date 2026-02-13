<script>
  import Header from './Header.svelte';
  import MobileDrawer from './MobileDrawer.svelte';
  import { getUIStore } from '../../stores/ui.svelte.js';

  let { currentPath, navigate, children } = $props();

  const ui = getUIStore();
</script>

<div class="app-shell">
  <Header {currentPath} {navigate} />

  {#if ui.mobileMenuOpen}
    <MobileDrawer {currentPath} {navigate} />
  {/if}

  <main class="app-main">
    {@render children()}
  </main>
</div>

<style>
  .app-shell {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }

  .app-main {
    flex: 1;
    padding: var(--space-lg);
    max-width: 1280px;
    margin: 0 auto;
    width: 100%;
  }

  @media (max-width: 767px) {
    .app-main {
      padding: var(--space-md);
    }
  }
</style>
