<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { STATUS_COLORS } from '../../constants/statuses.js';
  import KanbanCard from './KanbanCard.svelte';

  let { status, label, tasks = [] } = $props();

  const taskStore = getTaskStore();

  let dragOver = $state(false);

  function handleDragOver(e) {
    e.preventDefault();
    dragOver = true;
  }

  function handleDragLeave() {
    dragOver = false;
  }

  async function handleDrop(e) {
    e.preventDefault();
    dragOver = false;
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      try {
        await taskStore.updateTaskStatus(taskId, status);
      } catch (error) {
        console.error('Failed to update task status:', error);
        // Show user-friendly error message
        let message = 'Nu s-a putut actualiza statusul sarcinii.';
        if (error.message === 'STORAGE_FULL') {
          message = 'Spațiul de stocare este plin. Vă rugăm să ștergeți unele date.';
        } else if (error.message === 'DATA_INTEGRITY_VIOLATION') {
          message = 'Datele au fost compromise. Vă rugăm să reîncărcați aplicația.';
        } else if (error.message === 'TASK_NOT_FOUND') {
          message = 'Sarcina nu a fost găsită.';
        }
        alert(message); // Simple alert for now - could be replaced with toast notification
      }
    }
  }
</script>

<div
  class="kanban-column"
  data-testid="kanban-column"
  data-status={status}
  class:drag-over={dragOver}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
  role="region"
  aria-label="{label} ({tasks.length})"
>
  <div class="column-header">
    <span class="column-indicator" style="background-color: {STATUS_COLORS[status]}"></span>
    <h3 class="column-title">{label}</h3>
    <span class="column-count" data-testid="column-count">{tasks.length}</span>
  </div>

  <div class="column-body">
    {#each tasks as task (task.id)}
      <KanbanCard {task} />
    {/each}
  </div>
</div>

<style>
  .kanban-column {
    flex: 1;
    min-width: 220px;
    background: var(--color-gray-100);
    border-radius: var(--radius-md);
    display: flex;
    flex-direction: column;
    transition: background var(--transition-fast);
  }

  .kanban-column.drag-over {
    background: var(--color-gray-200);
  }

  .column-header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    padding: var(--space-md);
    border-bottom: 1px solid var(--color-gray-200);
  }

  .column-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .column-title {
    font-size: var(--font-size-sm);
    font-weight: 500;
    flex: 1;
  }

  .column-count {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    background: var(--color-white);
    padding: 1px 6px;
    border-radius: var(--radius-sm);
  }

  .column-body {
    flex: 1;
    padding: var(--space-sm);
    display: flex;
    flex-direction: column;
    gap: var(--space-sm);
    overflow-y: auto;
    min-height: 100px;
  }

  @media (max-width: 767px) {
    .kanban-column {
      min-width: auto;
    }

    .column-body {
      max-height: 300px;
    }
  }
</style>
