<script>
  let { label, value, subtitle = '', testId = '' } = $props();
</script>

<div class="metric-card" data-testid={testId}>
  <span class="metric-label">{label}</span>
  <span class="metric-value">{value}</span>
  {#if subtitle}
    <span class="metric-subtitle">{subtitle}</span>
  {/if}
</div>

<style>
  .metric-card {
    background: var(--color-white);
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-md);
    padding: var(--space-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    box-shadow: var(--shadow-sm);
    transition: box-shadow var(--transition-fast);
  }

  .metric-card:hover {
    box-shadow: var(--shadow-md);
  }

  .metric-label {
    font-size: var(--font-size-sm);
    color: var(--color-gray-300);
    font-weight: 500;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .metric-value {
    font-size: var(--font-size-h1);
    font-weight: 700;
    color: var(--color-black);
    line-height: 1.1;
  }

  .metric-subtitle {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
  }
</style>
