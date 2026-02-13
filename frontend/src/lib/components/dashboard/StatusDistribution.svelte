<script>
  import { onMount } from 'svelte';
  import { STATUS_LABELS, STATUS_ORDER, STATUS_COLORS } from '../../constants/statuses.js';

  let { tasksByStatus = {} } = $props();

  let canvas;
  let chart;

  let data = $derived(
    STATUS_ORDER.map(status => ({
      label: STATUS_LABELS[status],
      value: (tasksByStatus[status] || []).length,
      color: STATUS_COLORS[status]
    }))
  );

  onMount(async () => {
    const { Chart, DoughnutController, ArcElement, Tooltip, Legend } = await import('chart.js');
    Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: data.map(d => d.label),
        datasets: [{
          data: data.map(d => d.value),
          backgroundColor: data.map(d => d.color),
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { family: 'Noto Sans', size: 12 },
              padding: 16,
              usePointStyle: true
            }
          }
        },
        cutout: '60%'
      }
    });

    return () => {
      if (chart) chart.destroy();
    };
  });

  $effect(() => {
    if (chart) {
      chart.data.datasets[0].data = data.map(d => d.value);
      chart.update('none');
    }
  });
</script>

<div class="chart-wrapper">
  <canvas bind:this={canvas} aria-label="Distribuție status task-uri"></canvas>
</div>

<style>
  .chart-wrapper {
    max-width: 320px;
    margin: 0 auto;
  }
</style>
