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
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-md);
    padding: var(--space-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    box-shadow: var(--elevation-2);
    transition: var(--transition-shadow), var(--transition-transform);
    position: relative;
    overflow: hidden;
  }

  .metric-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: var(--color-black);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 250ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .metric-card:hover {
    box-shadow: var(--elevation-3);
    transform: translateY(-2px);
  }

  .metric-card:hover::before {
    transform: scaleX(1);
  }

  .metric-label {
    font-size: var(--font-size-sm);
    color: var(--color-gray-700);
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.8px;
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
