<script>
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { formatRelativeTime } from '../../utils/date.js';
  import StatusBadge from '../common/StatusBadge.svelte';

  let { tasks = [] } = $props();

  const ui = getUIStore();
</script>

<div class="recent-list">
  {#if tasks.length === 0}
    <p class="empty">Niciun task finalizat încă.</p>
  {:else}
    {#each tasks as task}
      <button class="recent-item" onclick={() => ui.openTaskDetail(task.id)}>
        <span class="recent-title">{task.title}</span>
        <div class="recent-meta">
          <StatusBadge status={task.status} />
          <span class="recent-time">{formatRelativeTime(task.updated_at)}</span>
        </div>
      </button>
    {/each}
  {/if}
</div>

<style>
  .recent-list {
    display: flex;
    flex-direction: column;
  }

  .recent-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-sm) 0;
    border-bottom: 1px solid var(--color-gray-100);
    background: none;
    border-left: none;
    border-right: none;
    border-top: none;
    cursor: pointer;
    text-align: left;
    font-family: var(--font-family);
    width: 100%;
    gap: var(--space-sm);
  }

  .recent-item:last-child {
    border-bottom: none;
  }

  .recent-item:hover {
    background: var(--color-gray-100);
    margin: 0 calc(var(--space-sm) * -1);
    padding-left: var(--space-sm);
    padding-right: var(--space-sm);
    border-radius: var(--radius-sm);
  }

  .recent-title {
    font-size: var(--font-size-sm);
    color: var(--color-black);
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-meta {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    flex-shrink: 0;
  }

  .recent-time {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    white-space: nowrap;
  }

  .empty {
    color: var(--color-gray-300);
    font-size: var(--font-size-sm);
    padding: var(--space-md) 0;
    text-align: center;
  }
</style>
