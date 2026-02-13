<script>
  import { getInitStore } from '../../stores/init.svelte.js';
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { fetchTemplate, enrichTemplate } from '../../services/template.js';
  import { LABELS, MESSAGES } from '../../constants/i18n.js';
  import * as repository from '../../repository/storage.js';
  import { nowISO } from '../../utils/date.js';

  let { navigate } = $props();

  const initStore = getInitStore();
  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();

  async function handleStart() {
    initStore.setLoading(true);
    initStore.setError(null);

    try {
      const template = await fetchTemplate();
      const { sections, subsections, tasks } = enrichTemplate(template);

      sectionStore.setSections(sections);
      sectionStore.setSubsections(subsections);
      taskStore.setTasks(tasks);

      const metadata = {
        initialized_at: nowISO(),
        last_updated: nowISO(),
        total_tasks: tasks.length,
        completed_tasks: 0,
        template_version: '1.0.0',
        app_version: '1.0.0'
      };
      repository.saveMetadata(metadata);
      repository.saveTemplateVersion('1.0.0');

      initStore.setInitialized(true);
      navigate('/dashboard');
    } catch (e) {
      console.error('Initialization failed:', e);
      initStore.setError(MESSAGES.templateLoadError);
    } finally {
      initStore.setLoading(false);
    }
  }
</script>

<main class="landing">
  <div class="landing-content">
    <h1 class="landing-title">{LABELS.appTitle}</h1>
    <p class="landing-description">{MESSAGES.welcomeDescription}</p>

    {#if initStore.error}
      <p class="landing-error" role="alert">{initStore.error}</p>
    {/if}

    <button
      class="btn-primary btn-large"
      onclick={handleStart}
      disabled={initStore.loading}
    >
      {#if initStore.loading}
        Se încarcă...
      {:else}
        {LABELS.start}
      {/if}
    </button>
  </div>
</main>

<style>
  .landing {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: var(--space-md);
  }

  .landing-content {
    max-width: 600px;
    text-align: center;
  }

  .landing-title {
    font-size: 48px;
    font-weight: 700;
    margin-bottom: var(--space-lg);
    letter-spacing: -0.5px;
  }

  .landing-description {
    color: var(--color-gray-800);
    margin-bottom: var(--space-xl);
    line-height: 1.7;
  }

  .landing-error {
    color: #d32f2f;
    margin-bottom: var(--space-md);
    font-size: var(--font-size-sm);
  }

  .btn-primary {
    background: var(--color-black);
    color: var(--color-white);
    border: none;
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-weight: 500;
    cursor: pointer;
    transition: opacity var(--transition-fast);
  }

  .btn-primary:hover:not(:disabled) {
    opacity: 0.9;
  }

  .btn-primary:active:not(:disabled) {
    opacity: 0.8;
  }

  .btn-primary:disabled {
    background: var(--color-gray-200);
    color: var(--color-gray-300);
    cursor: not-allowed;
  }

  .btn-large {
    padding: var(--space-md) var(--space-xl);
    font-size: 18px;
    min-width: 200px;
    min-height: 48px;
  }

  @media (max-width: 767px) {
    .landing-title {
      font-size: 36px;
    }
  }
</style>
