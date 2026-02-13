<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { LABELS } from '../../constants/i18n.js';
  import MetricCard from './MetricCard.svelte';
  import ProgressBySection from './ProgressBySection.svelte';
  import StatusDistribution from './StatusDistribution.svelte';
  import RecentActivity from './RecentActivity.svelte';

  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();
</script>

<div class="dashboard">
  <h1 class="page-title">{LABELS.dashboard}</h1>

  <div class="metrics-grid">
    <MetricCard
      label={LABELS.progress}
      value="{taskStore.stats.percentage}%"
      subtitle="{taskStore.stats.completed} / {taskStore.stats.total} {LABELS.tasks.toLowerCase()}"
      testId="metric-progress"
    />
    <MetricCard
      label={LABELS.total}
      value={taskStore.stats.total}
      testId="metric-total"
    />
    <MetricCard
      label={LABELS.completed}
      value={taskStore.stats.completed}
      testId="metric-completed"
    />
    <MetricCard
      label={LABELS.remaining}
      value={taskStore.stats.total - taskStore.stats.completed}
      testId="metric-remaining"
    />
  </div>

  <div class="charts-grid">
    <div class="chart-card">
      <h2 class="chart-title">{LABELS.progressBySection}</h2>
      <ProgressBySection
        sections={sectionStore.sections}
        tasks={taskStore.tasks}
      />
    </div>

    <div class="chart-card">
      <h2 class="chart-title">{LABELS.statusDistribution}</h2>
      <StatusDistribution tasksByStatus={taskStore.tasksByStatus} />
    </div>
  </div>

  <div class="recent-card">
    <h2 class="chart-title">{LABELS.recentActivity}</h2>
    <RecentActivity tasks={taskStore.recentlyCompleted} />
  </div>
</div>

<style>
  .dashboard {
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }

  .page-title {
    margin-bottom: var(--space-sm);
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-md);
  }

  .charts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-md);
  }

  .chart-card,
  .recent-card {
    background: var(--color-white);
    border: 1px solid var(--color-gray-100);
    border-radius: var(--radius-md);
    padding: var(--space-lg);
    box-shadow: var(--shadow-sm);
  }

  .chart-title {
    font-size: var(--font-size-h4);
    margin-bottom: var(--space-md);
  }

  @media (max-width: 1023px) {
    .metrics-grid {
      grid-template-columns: repeat(2, 1fr);
    }

    .charts-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 767px) {
    .metrics-grid {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
