<script>
  import { getFilterStore } from '../../stores/filters.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { LABELS } from '../../constants/i18n.js';
  import { STATUS_ORDER, STATUS_LABELS } from '../../constants/statuses.js';
  import Dropdown from './Dropdown.svelte';

  const filters = getFilterStore();
  const sectionStore = getSectionStore();

  let sectionOptions = $derived(
    sectionStore.sections.map(s => ({ value: s.id, label: s.section_title }))
  );

  let subsectionOptions = $derived(
    filters.sectionFilter
      ? sectionStore.getSubsectionsForSection(filters.sectionFilter)
          .map(s => ({ value: s.id, label: s.subsection_title }))
      : []
  );

  let statusOptions = $derived(
    STATUS_ORDER.map(s => ({ value: s, label: STATUS_LABELS[s] }))
  );
</script>

<div class="filter-bar">
  <Dropdown
    value={filters.sectionFilter || ''}
    options={sectionOptions}
    placeholder={LABELS.allSections}
    onchange={(v) => filters.setSectionFilter(v)}
  />

  <Dropdown
    value={filters.subsectionFilter || ''}
    options={subsectionOptions}
    placeholder={LABELS.allSubsections}
    disabled={!filters.sectionFilter}
    onchange={(v) => filters.setSubsectionFilter(v)}
  />

  <div class="status-filters">
    {#each statusOptions as opt}
      <label class="status-checkbox">
        <input
          type="checkbox"
          checked={filters.statusFilter.has(opt.value)}
          onchange={() => filters.toggleStatusFilter(opt.value)}
        />
        {opt.label}
      </label>
    {/each}
  </div>

  {#if filters.hasActiveFilters}
    <button class="reset-btn" onclick={() => filters.clearAllFilters()}>
      {LABELS.resetFilters}
    </button>
  {/if}
</div>

<style>
  .filter-bar {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    flex-wrap: wrap;
    padding: var(--space-sm) 0;
  }

  .status-filters {
    display: flex;
    gap: var(--space-sm);
    flex-wrap: wrap;
  }

  .status-checkbox {
    display: flex;
    align-items: center;
    gap: var(--space-xs);
    font-size: var(--font-size-sm);
    cursor: pointer;
    white-space: nowrap;
  }

  .status-checkbox input {
    cursor: pointer;
  }

  .reset-btn {
    background: none;
    border: none;
    color: var(--color-gray-800);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    cursor: pointer;
    text-decoration: underline;
    padding: var(--space-xs);
  }

  .reset-btn:hover {
    color: var(--color-black);
  }

  @media (max-width: 767px) {
    .filter-bar {
      flex-direction: column;
      align-items: stretch;
    }
  }
</style>
