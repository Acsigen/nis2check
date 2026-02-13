<script>
  import { getFilterStore } from '../../stores/filters.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { STATUS_LABELS } from '../../constants/statuses.js';

  const filters = getFilterStore();
  const sectionStore = getSectionStore();

  let chips = $derived(() => {
    const c = [];
    if (filters.sectionFilter) {
      const section = sectionStore.getSection(filters.sectionFilter);
      if (section) c.push({ type: 'section', label: section.section_title, clear: () => filters.setSectionFilter(null) });
    }
    if (filters.subsectionFilter) {
      const sub = sectionStore.getSubsection(filters.subsectionFilter);
      if (sub) c.push({ type: 'subsection', label: sub.subsection_title, clear: () => filters.setSubsectionFilter(null) });
    }
    for (const status of filters.statusFilter) {
      c.push({ type: 'status', label: STATUS_LABELS[status], clear: () => filters.toggleStatusFilter(status) });
    }
    return c;
  });
</script>

{#if chips().length > 0}
  <div class="chips" role="list" aria-label="Filtre active">
    {#each chips() as chip}
      <span class="chip" role="listitem">
        {chip.label}
        <button class="chip-remove" onclick={chip.clear} aria-label="Elimină filtru {chip.label}">
          &times;
        </button>
      </span>
    {/each}
  </div>
{/if}

<style>
  .chips {
    display: flex;
    gap: var(--space-xs);
    flex-wrap: wrap;
    padding: var(--space-xs) 0;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: var(--space-xs);
    padding: 2px var(--space-sm);
    background: var(--color-gray-100);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    color: var(--color-gray-800);
  }

  .chip-remove {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    color: var(--color-gray-800);
    padding: 0 2px;
    line-height: 1;
  }

  .chip-remove:hover {
    color: var(--color-black);
  }
</style>
