import { SESSION_KEYS } from '../repository/keys.js';

// Load initial state from sessionStorage
function loadFilters() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEYS.FILTERS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        section: parsed.section || null,
        subsection: parsed.subsection || null,
        statuses: new Set(parsed.statuses || [])
      };
    }
  } catch (e) {
    console.error('Failed to load filters from sessionStorage:', e);
  }
  return { section: null, subsection: null, statuses: new Set() };
}

const initial = loadFilters();

// Filter state
let sectionFilter = $state(initial.section);
let subsectionFilter = $state(initial.subsection);
let statusFilter = $state(initial.statuses);

function persistFilters() {
  sessionStorage.setItem(SESSION_KEYS.FILTERS, JSON.stringify({
    section: sectionFilter,
    subsection: subsectionFilter,
    statuses: [...statusFilter]
  }));
}

// Actions
function setSectionFilter(sectionId) {
  sectionFilter = sectionId;
  // Reset subsection when section changes
  subsectionFilter = null;
  persistFilters();
}

function setSubsectionFilter(subsectionId) {
  subsectionFilter = subsectionId;
  persistFilters();
}

function toggleStatusFilter(status) {
  const next = new Set(statusFilter);
  if (next.has(status)) {
    next.delete(status);
  } else {
    next.add(status);
  }
  statusFilter = next;
  persistFilters();
}

function clearAllFilters() {
  sectionFilter = null;
  subsectionFilter = null;
  statusFilter = new Set();
  persistFilters();
}

function hasActiveFilters() {
  return sectionFilter !== null || subsectionFilter !== null || statusFilter.size > 0;
}

export function getFilterStore() {
  return {
    get sectionFilter() { return sectionFilter; },
    get subsectionFilter() { return subsectionFilter; },
    get statusFilter() { return statusFilter; },
    get hasActiveFilters() { return hasActiveFilters(); },
    setSectionFilter,
    setSubsectionFilter,
    toggleStatusFilter,
    clearAllFilters
  };
}
