<script>
  let {
    value = '',
    options = [],
    placeholder = '',
    disabled = false,
    onchange,
    label = ''
  } = $props();

  function handleChange(e) {
    if (onchange) onchange(e.target.value || null);
  }
</script>

{#if label}
  <label class="dropdown-label">
    {label}
    <select class="dropdown" {value} {disabled} onchange={handleChange}>
      <option value="">{placeholder}</option>
      {#each options as opt}
        <option value={opt.value}>{opt.label}</option>
      {/each}
    </select>
  </label>
{:else}
  <select class="dropdown" {value} {disabled} onchange={handleChange} aria-label={placeholder}>
    <option value="">{placeholder}</option>
    {#each options as opt}
      <option value={opt.value}>{opt.label}</option>
    {/each}
  </select>
{/if}

<style>
  .dropdown-label {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--color-gray-800);
  }

  .dropdown {
    height: 40px;
    padding: var(--space-xs) var(--space-sm);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    background: var(--color-white);
    color: var(--color-black);
    cursor: pointer;
    appearance: auto;
    min-width: 120px;
    box-shadow: var(--elevation-1);
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  }

  .dropdown:hover:not(:disabled) {
    border-color: var(--color-gray-300);
    box-shadow: var(--elevation-2);
  }

  .dropdown:focus {
    outline: none;
    border-color: var(--color-black);
    box-shadow: var(--elevation-2), var(--focus-ring);
  }

  .dropdown:disabled {
    background: var(--color-gray-100);
    color: var(--color-gray-300);
    cursor: not-allowed;
    box-shadow: none;
  }
</style>
