<script>
  import { STATUS_LABELS, STATUS_COLORS } from '../../constants/statuses.js';

  let { status } = $props();
</script>

<span
  class="status-badge"
  style="background-color: {STATUS_COLORS[status]}20; color: {STATUS_COLORS[status]}; border-color: {STATUS_COLORS[status]}40"
>
  {STATUS_LABELS[status]}
</span>

<style>
  .status-badge {
    display: inline-block;
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-xs);
    font-weight: 500;
    border: 1px solid;
    white-space: nowrap;
  }
</style>
