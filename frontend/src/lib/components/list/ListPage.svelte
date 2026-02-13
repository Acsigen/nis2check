<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { getFilterStore } from '../../stores/filters.svelte.js';
  import { LABELS } from '../../constants/i18n.js';
  import FilterBar from '../common/FilterBar.svelte';
  import FilterChips from '../common/FilterChips.svelte';
  import SectionGroup from './SectionGroup.svelte';

  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();
  const filters = getFilterStore();

  let filteredTasks = $derived(() => {
    let result = taskStore.tasks;
    if (filters.sectionFilter) {
      result = result.filter(t => t.section_id === filters.sectionFilter);
    }
    if (filters.subsectionFilter) {
      result = result.filter(t => t.subsection_id === filters.subsectionFilter);
    }
    if (filters.statusFilter.size > 0) {
      result = result.filter(t => filters.statusFilter.has(t.status));
    }
    return result;
  });

  let displaySections = $derived(() => {
    const ft = filteredTasks();
    if (filters.sectionFilter) {
      return sectionStore.sections.filter(s => s.id === filters.sectionFilter);
    }
    const sectionIds = new Set(ft.map(t => t.section_id));
    return sectionStore.sections.filter(s => sectionIds.has(s.id));
  });
</script>

<div class="list-page">
  <h1 class="page-title">{LABELS.listView}</h1>

  <FilterBar />
  <FilterChips />

  {#if filteredTasks().length === 0}
    <p class="empty-state">{LABELS.noFilterResults}</p>
  {:else}
    <p class="showing-count">
      {LABELS.showing} {filteredTasks().length} {LABELS.of} {taskStore.stats.total} {LABELS.tasks.toLowerCase()}
    </p>
    {#each displaySections() as section (section.id)}
      <SectionGroup
        {section}
        tasks={filteredTasks().filter(t => t.section_id === section.id)}
        subsections={sectionStore.getSubsectionsForSection(section.id)}
      />
    {/each}
  {/if}
</div>

<style>
  .list-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }

  .page-title {
    margin-bottom: var(--space-sm);
  }

  .showing-count {
    font-size: var(--font-size-sm);
    color: var(--color-gray-300);
    margin-bottom: var(--space-sm);
  }

  .empty-state {
    text-align: center;
    padding: var(--space-2xl);
    color: var(--color-gray-300);
  }
</style>
