<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getFilterStore } from '../../stores/filters.svelte.js';
  import { LABELS } from '../../constants/i18n.js';
  import { STATUS_ORDER, STATUS_LABELS } from '../../constants/statuses.js';
  import FilterBar from '../common/FilterBar.svelte';
  import FilterChips from '../common/FilterChips.svelte';
  import KanbanColumn from './KanbanColumn.svelte';

  const taskStore = getTaskStore();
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
</script>

<div class="kanban-page">
  <h1 class="page-title">{LABELS.kanban}</h1>

  <FilterBar />
  <FilterChips />

  <div class="kanban-board">
    {#each STATUS_ORDER as status}
      <KanbanColumn
        {status}
        label={STATUS_LABELS[status]}
        tasks={filteredTasks().filter(t => t.status === status)}
      />
    {/each}
  </div>
</div>

<style>
  .kanban-page {
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }

  .page-title {
    margin-bottom: var(--space-sm);
  }

  .kanban-board {
    display: flex;
    gap: var(--space-md);
    overflow-x: auto;
    padding-bottom: var(--space-md);
    min-height: 400px;
  }

  @media (max-width: 767px) {
    .kanban-board {
      flex-direction: column;
      overflow-x: visible;
      min-height: auto;
    }
  }
</style>
