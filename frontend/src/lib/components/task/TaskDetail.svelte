<script>
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { STATUS_ORDER, STATUS_LABELS } from '../../constants/statuses.js';
  import { formatDateTime } from '../../utils/date.js';
  import { LABELS, MESSAGES } from '../../constants/i18n.js';

  let { taskId } = $props();

  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();
  const ui = getUIStore();

  let task = $derived(taskStore.getTask(taskId));

  // Local editing state
  let editStatus = $state('');
  let editNotes = $state('');
  let isDirty = $state(false);

  // Initialize edit state when task loads
  $effect(() => {
    if (task) {
      editStatus = task.status;
      editNotes = task.notes || '';
      isDirty = false;
    }
  });

  let sectionTitle = $derived(() => {
    if (!task) return '';
    const s = sectionStore.getSection(task.section_id);
    return s ? s.section_title : '';
  });

  let subsectionTitle = $derived(() => {
    if (!task) return '';
    const s = sectionStore.getSubsection(task.subsection_id);
    return s ? s.subsection_title : '';
  });

  let notesLength = $derived(editNotes.length);

  function handleStatusChange(e) {
    editStatus = e.target.value;
    isDirty = true;
  }

  function handleNotesInput(e) {
    editNotes = e.target.value;
    isDirty = true;
  }

  async function handleSave() {
    if (!task) return;

    try {
      if (editStatus !== task.status) {
        await taskStore.updateTaskStatus(task.id, editStatus);
      }
      if (editNotes !== (task.notes || '')) {
        await taskStore.updateTaskNotes(task.id, editNotes);
      }
      isDirty = false;
      ui.closeTaskDetail();
    } catch (error) {
      console.error('Failed to save task:', error);
      let message = 'Nu s-a putut salva sarcina.';
      if (error.message === 'STORAGE_FULL') {
        message = 'Spațiul de stocare este plin. Vă rugăm să ștergeți unele date.';
      } else if (error.message === 'DATA_INTEGRITY_VIOLATION') {
        message = 'Datele au fost compromise. Vă rugăm să reîncărcați aplicația.';
      } else if (error.message === 'STORAGE_QUOTA_WARNING') {
        message = 'Spațiul de stocare este aproape plin. Vă rugăm să exportați și ștergeți unele date.';
      }
      alert(message);
    }
  }

  function handleCancel() {
    ui.closeTaskDetail();
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') handleCancel();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if task}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="detail-overlay" onclick={handleCancel}>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_interactive_supports_focus -->
    <div class="detail-panel" data-testid="task-detail-modal" role="dialog" aria-modal="true" aria-label={task.title} tabindex="-1" onclick={(e) => e.stopPropagation()}>
      <div class="detail-header">
        <div>
          <h2 class="detail-title" data-testid="task-title">{task.title}</h2>
          <p class="detail-breadcrumb">{sectionTitle()} &rsaquo; {subsectionTitle()}</p>
        </div>
        <button class="close-btn" data-testid="modal-close" onclick={handleCancel} aria-label="Închide">
          &times;
        </button>
      </div>

      <div class="detail-body">
        <div class="field">
          <span class="field-label">{LABELS.description}</span>
          <p class="field-text">{task.description}</p>
        </div>

        <div class="field">
          <label class="field-label" for="task-status">{LABELS.status}</label>
          <select
            id="task-status"
            class="field-select"
            value={editStatus}
            onchange={handleStatusChange}
          >
            {#each STATUS_ORDER as status}
              <option value={status}>{STATUS_LABELS[status]}</option>
            {/each}
          </select>
        </div>

        <div class="field">
          <label class="field-label" for="task-notes">{LABELS.notes}</label>
          <textarea
            id="task-notes"
            class="field-textarea"
            value={editNotes}
            oninput={handleNotesInput}
            maxlength="2000"
            rows="5"
            placeholder="Adăugați note..."
          ></textarea>
          <span class="char-count">{notesLength}/2000</span>
        </div>

        <div class="field-meta">
          <span>{LABELS.created}: {formatDateTime(task.created_at)}</span>
          <span>{LABELS.updated}: {formatDateTime(task.updated_at)}</span>
        </div>
      </div>

      <div class="detail-footer">
        <button class="btn btn-secondary" onclick={handleCancel}>
          {LABELS.cancel}
        </button>
        <button class="btn btn-primary" onclick={handleSave} disabled={!isDirty}>
          {LABELS.save}
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .detail-overlay {
    position: fixed;
    inset: 0;
    background: rgba(34, 34, 34, 0.5);
    z-index: 800;
    display: flex;
    justify-content: flex-end;
    animation: fade-in 200ms ease;
  }

  .detail-panel {
    background: var(--color-white);
    width: 50%;
    max-width: 640px;
    min-width: 360px;
    height: 100%;
    overflow-y: auto;
    box-shadow: var(--elevation-5);
    display: flex;
    flex-direction: column;
    animation: slide-in-right 200ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .detail-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: var(--space-lg);
    border-bottom: 1px solid var(--color-gray-100);
    gap: var(--space-md);
  }

  .detail-title {
    font-size: var(--font-size-h3);
    font-weight: 500;
    line-height: 1.3;
  }

  .detail-breadcrumb {
    font-size: var(--font-size-sm);
    color: var(--color-gray-300);
    margin-top: var(--space-xs);
  }

  .close-btn {
    background: none;
    border: none;
    font-size: 28px;
    cursor: pointer;
    min-width: 44px;
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-black);
    border-radius: var(--radius-sm);
    flex-shrink: 0;
  }

  .close-btn:hover {
    background: var(--color-gray-100);
  }

  .detail-body {
    flex: 1;
    padding: var(--space-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-lg);
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
  }

  .field-label {
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--color-gray-800);
  }

  .field-text {
    font-size: var(--font-size-sm);
    line-height: 1.6;
    color: var(--color-black);
  }

  .field-select {
    height: 40px;
    padding: var(--space-xs) var(--space-sm);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    background: var(--color-white);
    width: fit-content;
    min-width: 200px;
    box-shadow: var(--elevation-1);
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  }

  .field-select:hover {
    border-color: var(--color-gray-300);
    box-shadow: var(--elevation-2);
  }

  .field-select:focus {
    outline: none;
    border-color: var(--color-black);
    box-shadow: var(--elevation-2), var(--focus-ring);
  }

  .field-textarea {
    padding: var(--space-sm);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    resize: vertical;
    min-height: 100px;
    line-height: 1.5;
    box-shadow: var(--elevation-1);
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  }

  .field-textarea:hover {
    border-color: var(--color-gray-300);
    box-shadow: var(--elevation-2);
  }

  .field-textarea:focus {
    outline: none;
    border-color: var(--color-black);
    box-shadow: var(--elevation-2), var(--focus-ring);
  }

  .char-count {
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    text-align: right;
  }

  .field-meta {
    display: flex;
    flex-direction: column;
    gap: var(--space-xs);
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
  }

  .detail-footer {
    padding: var(--space-md) var(--space-lg);
    border-top: 1px solid var(--color-gray-100);
    display: flex;
    justify-content: flex-end;
    gap: var(--space-sm);
  }

  .btn {
    font-family: var(--font-family);
    font-weight: 500;
    border-radius: var(--radius-sm);
    cursor: pointer;
    padding: var(--space-sm) var(--space-md);
    font-size: var(--font-size-sm);
    min-height: 40px;
  }

  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-secondary {
    background: var(--color-white);
    color: var(--color-black);
    border: 1px solid var(--color-gray-100);
  }

  .btn-secondary:hover { background: var(--color-gray-100); }

  .btn-primary {
    background: var(--color-black);
    color: var(--color-white);
    border: 1px solid var(--color-black);
  }

  .btn-primary:hover:not(:disabled) { opacity: 0.9; }

  @media (max-width: 767px) {
    .detail-panel {
      width: 100%;
      min-width: auto;
      max-width: none;
    }
  }

  @keyframes fade-in {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes slide-in-right {
    from { transform: translateX(100%); }
    to { transform: translateX(0); }
  }
</style>
