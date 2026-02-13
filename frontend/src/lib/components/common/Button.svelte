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
    font-weight: var(--btn-font-weight);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: var(--transition-shadow), var(--transition-transform), var(--transition-color);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-xs);
    white-space: nowrap;
    letter-spacing: var(--btn-letter-spacing);
  }

  .btn:disabled {
    cursor: not-allowed;
    opacity: 1;
    background: var(--color-gray-100) !important;
    color: var(--color-gray-400) !important;
    border-color: var(--color-gray-200) !important;
    box-shadow: none !important;
    transform: none !important;
  }

  /* Primary Button - Black with Elevation */
  .btn-primary {
    background: var(--color-black);
    color: var(--color-white);
    border: 1px solid var(--color-black);
    box-shadow: var(--btn-elevation-rest);
  }

  .btn-primary:hover:not(:disabled) {
    background: var(--color-gray-900);
    box-shadow: var(--btn-elevation-hover);
    transform: translateY(-1px);
  }

  .btn-primary:active:not(:disabled) {
    background: var(--color-black);
    box-shadow: var(--btn-elevation-pressed);
    transform: translateY(0);
  }

  .btn-primary:focus-visible {
    outline: 2px solid var(--color-black);
    outline-offset: var(--focus-ring-offset);
    box-shadow: var(--btn-elevation-hover), var(--focus-ring);
  }

  /* Secondary Button - White with Enhanced Borders */
  .btn-secondary {
    background: var(--color-white);
    color: var(--color-black);
    border: 1px solid var(--color-gray-300);
    box-shadow: var(--btn-elevation-rest);
  }

  .btn-secondary:hover:not(:disabled) {
    background: var(--color-gray-50);
    border-color: var(--color-black);
    box-shadow: var(--btn-elevation-hover);
    transform: translateY(-1px);
  }

  .btn-secondary:active:not(:disabled) {
    background: var(--color-gray-100);
    border-color: var(--color-black);
    box-shadow: var(--btn-elevation-pressed);
    transform: translateY(0);
  }

  .btn-secondary:focus-visible {
    outline: 2px solid var(--color-black);
    outline-offset: var(--focus-ring-offset);
    box-shadow: var(--btn-elevation-hover), var(--focus-ring);
  }

  /* Tertiary Button - Transparent with Subtle Hover */
  .btn-tertiary {
    background: transparent;
    color: var(--color-gray-800);
    border: 1px solid transparent;
    box-shadow: none;
  }

  .btn-tertiary:hover:not(:disabled) {
    background: var(--color-gray-100);
    color: var(--color-black);
    border-color: var(--color-gray-200);
  }

  .btn-tertiary:active:not(:disabled) {
    background: var(--color-gray-150);
  }

  .btn-tertiary:focus-visible {
    outline: 2px solid var(--color-black);
    outline-offset: var(--focus-ring-offset);
    background: var(--color-gray-50);
  }

  /* Size Variants */
  .btn-small {
    height: var(--btn-height-sm);
    padding: 0 var(--btn-padding-inline-sm);
    font-size: var(--font-size-sm);
    border-radius: var(--radius-sm);
  }

  .btn-medium {
    height: var(--btn-height-md);
    padding: 0 var(--btn-padding-inline-md);
    font-size: var(--font-size-sm);
    border-radius: var(--radius-sm);
  }

  .btn-large {
    height: var(--btn-height-lg);
    padding: 0 var(--btn-padding-inline-lg);
    font-size: 16px;
    border-radius: var(--radius-md);
  }
</style>
