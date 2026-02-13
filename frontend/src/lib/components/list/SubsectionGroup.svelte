<script>
  import { TASK_STATUS } from '../../constants/statuses.js';
  import TaskRow from './TaskRow.svelte';

  let { subsection, tasks = [] } = $props();

  let expanded = $state(true);

  let doneCount = $derived(tasks.filter(t => t.status === TASK_STATUS.DONE).length);

  function toggle() {
    expanded = !expanded;
  }
</script>

<div class="subsection-group">
  <button class="subsection-header" onclick={toggle} aria-expanded={expanded}>
    <span class="expand-icon">{expanded ? '▼' : '▶'}</span>
    <span class="subsection-title">{subsection.subsection_title}</span>
    <span class="subsection-progress">{doneCount}/{tasks.length}</span>
  </button>

  {#if expanded}
    <div class="subsection-body">
      {#each tasks.sort((a, b) => a.order - b.order) as task (task.id)}
        <TaskRow {task} />
      {/each}
    </div>
  {/if}
</div>

<style>
  .subsection-group {
    border-bottom: 1px solid var(--color-gray-100);
  }

  .subsection-group:last-child {
    border-bottom: none;
  }

  .subsection-header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    width: 100%;
    padding: var(--space-sm) var(--space-md) var(--space-sm) var(--space-xl);
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    font-weight: 500;
    text-align: left;
    color: var(--color-gray-800);
    min-height: 44px;
  }

  .subsection-header:hover {
    background: var(--color-gray-100);
  }

  .expand-icon {
    font-size: 10px;
    width: 14px;
    text-align: center;
    flex-shrink: 0;
  }

  .subsection-title {
    flex: 1;
  }

  .subsection-progress {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    flex-shrink: 0;
  }

  .subsection-body {
    padding-left: var(--space-xl);
  }
</style>
