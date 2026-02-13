<script>
  let { onclose, title, children } = $props();

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      onclose();
    }
  }

  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) {
      onclose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="modal-overlay" onclick={handleOverlayClick}>
  <div class="modal" role="dialog" aria-modal="true" aria-label={title}>
    <div class="modal-header">
      <h2 class="modal-title">{title}</h2>
      <button class="modal-close" onclick={onclose} aria-label="Închide">
        &times;
      </button>
    </div>
    <div class="modal-body">
      {@render children()}
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    background: rgba(34, 34, 34, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 900;
    padding: var(--space-md);
    animation: fade-in 200ms ease;
  }

  .modal {
    background: var(--color-white);
    border-radius: var(--radius-lg);
    box-shadow: var(--elevation-5);
    max-width: 600px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    animation: scale-in 200ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-md) var(--space-lg);
    border-bottom: 1px solid var(--color-gray-100);
  }

  .modal-title {
    font-size: var(--font-size-h3);
    font-weight: 500;
  }

  .modal-close {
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
    border-radius: var(--radius-sm);
  }

  .modal-close:hover {
    background: var(--color-gray-100);
  }

  .modal-body {
    padding: var(--space-lg);
  }

  @media (max-width: 767px) {
    .modal-overlay {
      padding: 0;
      align-items: stretch;
    }

    .modal {
      max-width: none;
      max-height: none;
      border-radius: 0;
      height: 100%;
    }
  }

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes scale-in {
    from { transform: scale(0.95); opacity: 0; }
    to { transform: scale(1); opacity: 1; }
  }
</style>
