<script>
  import { TASK_STATUS } from '../../constants/statuses.js';

  let { sections = [], tasks = [] } = $props();

  let sectionProgress = $derived(
    sections.map(section => {
      const sectionTasks = tasks.filter(t => t.section_id === section.id);
      const done = sectionTasks.filter(t => t.status === TASK_STATUS.DONE).length;
      const total = sectionTasks.length;
      const percentage = total > 0 ? Math.round((done / total) * 100) : 0;
      return {
        id: section.id,
        title: section.section_title,
        done,
        total,
        percentage
      };
    })
  );
</script>

<div class="section-progress">
  {#each sectionProgress as section}
    <div class="section-row">
      <div class="section-info">
        <span class="section-name">{section.title}</span>
        <span class="section-count">{section.done}/{section.total}</span>
      </div>
      <div class="bar-track">
        <div
          class="bar-fill"
          style="width: {section.percentage}%"
          role="progressbar"
          aria-valuenow={section.percentage}
          aria-valuemin="0"
          aria-valuemax="100"
        ></div>
      </div>
    </div>
  {/each}
</div>

<style>
  .section-progress {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
  }

  .section-row {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
  }

  .section-info {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }

  .section-name {
    font-size: var(--font-size-sm);
    color: var(--color-black);
    font-weight: 500;
  }

  .section-count {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
  }

  .bar-track {
    height: 8px;
    background: var(--color-gray-100);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    background: var(--color-status-done);
    border-radius: var(--radius-sm);
    transition: width var(--transition-normal);
    min-width: 0;
  }
</style>
