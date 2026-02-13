<script>
  import { TASK_STATUS } from '../../constants/statuses.js';
  import SubsectionGroup from './SubsectionGroup.svelte';

  let { section, tasks = [], subsections = [] } = $props();

  let expanded = $state(true);

  let doneCount = $derived(tasks.filter(t => t.status === TASK_STATUS.DONE).length);

  function toggle() {
    expanded = !expanded;
  }
</script>

<div class="section-group">
  <button class="section-header" onclick={toggle} aria-expanded={expanded}>
    <span class="expand-icon">{expanded ? '▼' : '▶'}</span>
    <span class="section-title">{section.section_title}</span>
    <span class="section-progress">{doneCount}/{tasks.length}</span>
  </button>

  {#if expanded}
    <div class="section-body">
      {#each subsections as sub (sub.id)}
        <SubsectionGroup
          subsection={sub}
          tasks={tasks.filter(t => t.subsection_id === sub.id)}
        />
      {/each}
    </div>
  {/if}
</div>

<style>
  .section-group {
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-md);
    margin-bottom: var(--space-sm);
    overflow: hidden;
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    width: 100%;
    padding: var(--space-md);
    background: var(--color-white);
    border: none;
    cursor: pointer;
    font-family: var(--font-family);
    font-size: 16px;
    font-weight: 500;
    text-align: left;
    color: var(--color-black);
    min-height: 44px;
  }

  .section-header:hover {
    background: var(--color-gray-100);
  }

  .expand-icon {
    font-size: var(--font-size-xs);
    width: 16px;
    text-align: center;
    flex-shrink: 0;
  }

  .section-title {
    flex: 1;
  }

  .section-progress {
    font-size: var(--font-size-sm);
    color: var(--color-gray-300);
    flex-shrink: 0;
  }

  .section-body {
    border-top: 1px solid var(--color-gray-100);
  }
</style>
