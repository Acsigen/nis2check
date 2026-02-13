<script>
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { formatRelativeTime } from '../../utils/date.js';
  import { STATUS_ORDER, STATUS_LABELS } from '../../constants/statuses.js';

  let { task } = $props();

  const ui = getUIStore();
  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();

  let sectionTitle = $derived(() => {
    const s = sectionStore.getSection(task.section_id);
    return s ? s.section_title : '';
  });

  function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', task.id);
    e.dataTransfer.effectAllowed = 'move';
  }

  function handleStatusChange(e) {
    taskStore.updateTaskStatus(task.id, e.target.value);
  }
</script>

<div
  class="kanban-card"
  data-testid="kanban-card"
  data-task-id={task.id}
  data-status={task.status}
  draggable="true"
  ondragstart={handleDragStart}
  role="article"
  aria-label={task.title}
>
  <button class="card-title" data-testid="card-title" onclick={() => ui.openTaskDetail(task.id)}>
    {task.title}
  </button>
  <span class="card-section">{sectionTitle()}</span>

  <div class="card-footer">
    <select
      class="card-status-select mobile-only"
      value={task.status}
      onchange={handleStatusChange}
      aria-label="Status"
    >
      {#each STATUS_ORDER as s}
        <option value={s}>{STATUS_LABELS[s]}</option>
      {/each}
    </select>
    <span class="card-time">{formatRelativeTime(task.updated_at)}</span>
  </div>
</div>

<style>
  .kanban-card {
    background: var(--color-white);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-md);
    padding: var(--space-md);
    cursor: grab;
    box-shadow: var(--elevation-2);
    transition: var(--transition-shadow), var(--transition-transform);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
  }

  .kanban-card:hover {
    box-shadow: var(--elevation-3);
    transform: translateY(-2px);
    border-color: var(--color-gray-300);
  }

  .kanban-card:active {
    cursor: grabbing;
    box-shadow: var(--elevation-5);
    transform: rotate(1deg);
  }

  .card-title {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--color-black);
    background: none;
    border: none;
    cursor: pointer;
    text-align: left;
    padding: 0;
    font-family: var(--font-family);
    line-height: 1.4;
  }

  .card-title:hover {
    text-decoration: underline;
  }

  .card-section {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: var(--space-xs);
  }

  .card-status-select {
    display: none;
    font-family: var(--font-family);
    font-size: var(--font-size-xs);
    padding: 1px 2px;
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-sm);
    background: var(--color-white);
  }

  .card-time {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
  }

  @media (max-width: 767px) {
    .card-status-select {
      display: inline-block;
    }
  }
</style>
