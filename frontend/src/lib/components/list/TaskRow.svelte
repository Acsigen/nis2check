<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { STATUS_ORDER, STATUS_LABELS } from '../../constants/statuses.js';
  import { formatRelativeTime } from '../../utils/date.js';
  import StatusBadge from '../common/StatusBadge.svelte';

  let { task } = $props();

  const taskStore = getTaskStore();
  const ui = getUIStore();

  function handleStatusChange(e) {
    taskStore.updateTaskStatus(task.id, e.target.value);
  }
</script>

<div class="task-row" data-testid="task-row" data-task-id={task.id} data-status={task.status}>
  <button class="task-title" onclick={() => ui.openTaskDetail(task.id)}>
    {task.title}
  </button>

  <div class="task-meta">
    <select
      class="status-select"
      data-testid="status-dropdown"
      value={task.status}
      onchange={handleStatusChange}
      aria-label="Status {task.title}"
      onclick={(e) => e.stopPropagation()}
    >
      {#each STATUS_ORDER as status}
        <option value={status}>{STATUS_LABELS[status]}</option>
      {/each}
    </select>

    <span class="task-time">{formatRelativeTime(task.updated_at)}</span>
  </div>
</div>

<style>
  .task-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-sm) var(--space-md);
    border-bottom: 1px solid var(--color-gray-100);
    gap: var(--space-sm);
    min-height: 44px;
  }

  .task-row:last-child {
    border-bottom: none;
  }

  .task-row:hover {
    background: var(--color-gray-100);
  }

  .task-title {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    color: var(--color-black);
    text-align: left;
    padding: 0;
  }

  .task-title:hover {
    text-decoration: underline;
  }

  .task-meta {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    flex-shrink: 0;
  }

  .status-select {
    font-family: var(--font-family);
    font-size: var(--font-size-xs);
    padding: 2px 4px;
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-sm);
    background: var(--color-white);
    cursor: pointer;
  }

  .task-time {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    min-width: 60px;
    text-align: right;
    white-space: nowrap;
  }

  @media (max-width: 767px) {
    .task-row {
      flex-wrap: wrap;
    }

    .task-title {
      flex-basis: 100%;
    }

    .task-meta {
      flex-basis: 100%;
      justify-content: space-between;
    }
  }
</style>
