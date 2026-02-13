<script>
  let {
    variant = 'primary',
    size = 'medium',
    disabled = false,
    onclick,
    children
  } = $props();
</script>

<button
  class="btn btn-{variant} btn-{size}"
  {disabled}
  {onclick}
>
  {@render children()}
</button>

<style>
  .btn {
    font-family: var(--font-family);
    font-weight: 500;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: opacity var(--transition-fast);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-xs);
    white-space: nowrap;
  }

  .btn:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  /* Variants */
  .btn-primary {
    background: var(--color-black);
    color: var(--color-white);
    border: 1px solid var(--color-black);
  }

  .btn-primary:hover:not(:disabled) { opacity: 0.9; }
  .btn-primary:active:not(:disabled) { opacity: 0.8; }

  .btn-secondary {
    background: var(--color-white);
    color: var(--color-black);
    border: 1px solid var(--color-black);
  }

  .btn-secondary:hover:not(:disabled) { background: var(--color-gray-100); }

  .btn-tertiary {
    background: transparent;
    color: var(--color-black);
    border: 1px solid transparent;
  }

  .btn-tertiary:hover:not(:disabled) { background: var(--color-gray-100); }

  /* Sizes */
  .btn-small { height: 32px; padding: 0 12px; font-size: var(--font-size-xs); }
  .btn-medium { height: 40px; padding: 0 16px; font-size: var(--font-size-sm); }
  .btn-large { height: 48px; padding: 0 24px; font-size: 16px; }
</style>
