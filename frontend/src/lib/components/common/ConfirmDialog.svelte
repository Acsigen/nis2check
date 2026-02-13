<script>
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { LABELS } from '../../constants/i18n.js';

  let { config } = $props();

  const ui = getUIStore();

  function handleConfirm() {
    if (config.onConfirm) config.onConfirm();
    ui.closeConfirmDialog();
  }

  function handleCancel() {
    ui.closeConfirmDialog();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') handleCancel();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<!-- svelte-ignore a11y_no_static_element_interactions -->
<!-- svelte-ignore a11y_click_events_have_key_events -->
<div class="confirm-overlay" onclick={handleCancel}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_interactive_supports_focus -->
  <div class="confirm-dialog" role="alertdialog" aria-modal="true" aria-label={config.title} tabindex="-1" onclick={(e) => e.stopPropagation()}>
    <h3 class="confirm-title">{config.title}</h3>
    <p class="confirm-message">{config.message}</p>
    <div class="confirm-actions">
      <button class="btn btn-secondary" onclick={handleCancel}>
        {LABELS.cancel}
      </button>
      <button
        class="btn btn-confirm"
        data-testid="confirm-dialog-confirm"
        class:btn-danger={config.danger}
        onclick={handleConfirm}
      >
        {config.confirmLabel || LABELS.save}
      </button>
    </div>
  </div>
</div>

<style>
  .confirm-overlay {
    position: fixed;
    inset: 0;
    background: rgba(34, 34, 34, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 950;
    padding: var(--space-md);
    animation: fade-in 200ms ease;
  }

  .confirm-dialog {
    background: var(--color-white);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    max-width: 440px;
    width: 100%;
    padding: var(--space-lg);
  }

  .confirm-title {
    font-size: var(--font-size-h3);
    margin-bottom: var(--space-md);
  }

  .confirm-message {
    color: var(--color-gray-800);
    margin-bottom: var(--space-lg);
    line-height: 1.6;
  }

  .confirm-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-sm);
  }

  .btn {
    font-family: var(--font-family);
    font-weight: 500;
    border-radius: var(--radius-sm);
    cursor: pointer;
    padding: var(--space-sm) var(--space-md);
    font-size: var(--font-size-sm);
    min-height: 40px;
  }

  .btn-secondary {
    background: var(--color-white);
    color: var(--color-black);
    border: 1px solid var(--color-gray-100);
  }

  .btn-secondary:hover { background: var(--color-gray-100); }

  .btn-confirm {
    background: var(--color-black);
    color: var(--color-white);
    border: 1px solid var(--color-black);
  }

  .btn-confirm:hover { opacity: 0.9; }

  .btn-danger {
    background: #d32f2f;
    border-color: #d32f2f;
  }

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }
</style>
