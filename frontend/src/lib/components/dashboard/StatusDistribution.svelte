<script>
  import { onMount } from 'svelte';
  import { STATUS_LABELS, STATUS_ORDER, STATUS_COLORS } from '../../constants/statuses.js';

  let { tasksByStatus = {} } = $props();

  let canvas;
  let chart;
  let loadError = $state(false);

  let data = $derived(
    STATUS_ORDER.map(status => ({
      label: STATUS_LABELS[status],
      value: (tasksByStatus[status] || []).length,
      color: STATUS_COLORS[status]
    }))
  );

  // Finding #13: Add error handling for Chart.js load failure
  onMount(async () => {
    try {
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
    } catch (error) {
      console.error('Failed to load Chart.js:', error);
      loadError = true;
    }
  });

  $effect(() => {
    if (chart) {
      chart.data.datasets[0].data = data.map(d => d.value);
      chart.update('none');
    }
  });
</script>

<div class="chart-wrapper">
  {#if loadError}
    <!-- Finding #13: Fallback table when Chart.js fails to load -->
    <div class="fallback-table">
      <p class="fallback-title">Distribuție status task-uri</p>
      <table>
        {#each data as item}
          <tr>
            <td>
              <span class="status-dot" style="background-color: {item.color}"></span>
              {item.label}
            </td>
            <td class="value">{item.value}</td>
          </tr>
        {/each}
      </table>
    </div>
  {:else}
    <canvas bind:this={canvas} aria-label="Distribuție status task-uri"></canvas>
  {/if}
</div>

<style>
  .chart-wrapper {
    max-width: 320px;
    margin: 0 auto;
  }

  .fallback-table {
    text-align: left;
  }

  .fallback-title {
    font-weight: 500;
    margin-bottom: 12px;
    font-size: 14px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
  }

  tr {
    border-bottom: 1px solid var(--color-gray-100);
  }

  tr:last-child {
    border-bottom: none;
  }

  td {
    padding: 8px 4px;
    font-size: 14px;
  }

  .status-dot {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    margin-right: 8px;
    vertical-align: middle;
  }

  .value {
    text-align: right;
    font-weight: 500;
  }
</style>
