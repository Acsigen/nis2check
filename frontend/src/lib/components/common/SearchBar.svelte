<script>
  import { getUIStore } from '../../stores/ui.svelte.js';
  import { getTaskStore } from '../../stores/tasks.svelte.js';
  import { getSectionStore } from '../../stores/sections.svelte.js';
  import { searchTasks } from '../../services/search.js';
  import { debounce } from '../../utils/debounce.js';
  import { LABELS } from '../../constants/i18n.js';

  const ui = getUIStore();
  const taskStore = getTaskStore();
  const sectionStore = getSectionStore();

  let results = $state([]);
  let showResults = $state(false);
  let selectedIndex = $state(-1);

  const performSearch = debounce((query) => {
    if (!query || query.trim().length === 0) {
      results = [];
      showResults = false;
      return;
    }
    results = searchTasks(query, taskStore.tasks);
    showResults = results.length > 0;
    selectedIndex = -1;
  }, 300);

  function handleInput(e) {
    ui.setSearchQuery(e.target.value);
    performSearch(e.target.value);
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      showResults = false;
      e.target.blur();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, results.length - 1);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, -1);
    }
    if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      selectResult(results[selectedIndex]);
    }
  }

  function selectResult(task) {
    showResults = false;
    ui.setSearchQuery('');
    ui.openTaskDetail(task.id);
  }

  function getSectionTitle(sectionId) {
    const section = sectionStore.getSection(sectionId);
    return section ? section.section_title : '';
  }

  function getSubsectionTitle(subsectionId) {
    const sub = sectionStore.getSubsection(subsectionId);
    return sub ? sub.subsection_title : '';
  }
</script>

<div class="search-wrapper">
  <input
    type="search"
    class="search-input"
    data-testid="search-input"
    placeholder={LABELS.searchPlaceholder}
    value={ui.searchQuery}
    oninput={handleInput}
    onkeydown={handleKeydown}
    onfocus={() => { if (results.length > 0) showResults = true; }}
    onblur={() => setTimeout(() => { showResults = false; }, 200)}
    aria-label={LABELS.search}
    aria-expanded={showResults}
    role="combobox"
    aria-controls="search-results-list"
    aria-autocomplete="list"
  />

  {#if showResults}
    <div class="search-results" data-testid="search-results" role="listbox" id="search-results-list">
      {#each results as task, i}
        <button
          class="search-result"
          data-testid="search-result-item"
          class:selected={i === selectedIndex}
          onclick={() => selectResult(task)}
          role="option"
          aria-selected={i === selectedIndex}
        >
          <span class="result-title">{task.title}</span>
          <span class="result-breadcrumb">
            {getSectionTitle(task.section_id)} &rsaquo; {getSubsectionTitle(task.subsection_id)}
          </span>
        </button>
      {/each}
    </div>
  {/if}

  {#if ui.searchQuery && !showResults && results.length === 0}
    <div class="search-results" data-testid="search-results">
      <div class="no-results" data-testid="search-no-results">{LABELS.noTasksFound}</div>
    </div>
  {/if}
</div>

<style>
  .search-wrapper {
    position: relative;
  }

  .search-input {
    width: 240px;
    height: 36px;
    padding: var(--space-xs) var(--space-md);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-sm);
    font-family: var(--font-family);
    font-size: var(--font-size-sm);
    background: var(--color-white);
    color: var(--color-black);
    box-shadow: var(--elevation-1);
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  }

  .search-input:hover {
    border-color: var(--color-gray-300);
    box-shadow: var(--elevation-2);
  }

  .search-input:focus {
    outline: none;
    border-color: var(--color-black);
    box-shadow: var(--elevation-2), var(--focus-ring);
  }

  .search-input::placeholder {
    color: var(--color-gray-300);
  }

  .search-results {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: var(--space-xs);
    background: var(--color-white);
    border: 1px solid var(--color-gray-200);
    border-radius: var(--radius-md);
    box-shadow: var(--elevation-4);
    max-height: 320px;
    overflow-y: auto;
    z-index: 300;
    animation: dropdown-appear 150ms cubic-bezier(0.4, 0.0, 0.2, 1);
  }

  .search-result {
    display: block;
    width: 100%;
    text-align: left;
    padding: var(--space-sm) var(--space-md);
    background: none;
    border: none;
    cursor: pointer;
    font-family: var(--font-family);
    border-bottom: 1px solid var(--color-gray-100);
  }

  .search-result:last-child {
    border-bottom: none;
  }

  .search-result:hover,
  .search-result.selected {
    background: var(--color-gray-100);
  }

  .result-title {
    display: block;
    font-size: var(--font-size-sm);
    font-weight: 500;
    color: var(--color-black);
  }

  .result-breadcrumb {
    display: block;
    font-size: var(--font-size-xs);
    color: var(--color-gray-300);
    margin-top: 2px;
  }

  .no-results {
    padding: var(--space-md);
    text-align: center;
    color: var(--color-gray-300);
    font-size: var(--font-size-sm);
  }

  @media (max-width: 767px) {
    .search-input {
      width: 160px;
    }
  }
</style>
