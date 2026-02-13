<script>
  let { value = 0, label = '' } = $props();

  let clampedValue = $derived(Math.max(0, Math.min(100, value)));
</script>

<div class="progress-wrapper">
  {#if label}
    <div class="progress-label">
      <span>{label}</span>
      <span>{clampedValue}%</span>
    </div>
  {/if}
  <div class="progress-bar" role="progressbar" aria-valuenow={clampedValue} aria-valuemin="0" aria-valuemax="100">
    <div class="progress-fill" style="width: {clampedValue}%"></div>
  </div>
</div>

<style>
  .progress-wrapper {
    width: 100%;
  }

  .progress-label {
    display: flex;
    justify-content: space-between;
    font-size: var(--font-size-sm);
    margin-bottom: var(--space-xs);
    color: var(--color-gray-800);
  }

  .progress-bar {
    height: 8px;
    background: var(--color-gray-100);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    background: var(--color-black);
    border-radius: var(--radius-sm);
    transition: width var(--transition-normal);
  }
</style>
