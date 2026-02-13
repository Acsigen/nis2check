import { STORAGE_KEYS, APP_VERSION } from './keys.js';

// --- Read Operations ---

export function isInitialized() {
  return localStorage.getItem(STORAGE_KEYS.INITIALIZED) === 'true';
}

export function loadSections() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SECTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load sections from localStorage:', e);
    return [];
  }
}

export function loadSubsections() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBSECTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load subsections from localStorage:', e);
    return [];
  }
}

export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load tasks from localStorage:', e);
    return [];
  }
}

export function loadMetadata() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.METADATA);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('Failed to load metadata from localStorage:', e);
    return null;
  }
}

// --- Write Operations ---

export function setInitialized() {
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  localStorage.setItem(STORAGE_KEYS.VERSION, APP_VERSION);
}

export function saveSections(sections) {
  try {
    localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(sections));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      throw new Error('STORAGE_FULL');
    }
    console.error('Failed to save sections:', e);
  }
}

export function saveSubsections(subsections) {
  try {
    localStorage.setItem(STORAGE_KEYS.SUBSECTIONS, JSON.stringify(subsections));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      throw new Error('STORAGE_FULL');
    }
    console.error('Failed to save subsections:', e);
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      throw new Error('STORAGE_FULL');
    }
    console.error('Failed to save tasks:', e);
  }
}

export function saveMetadata(metadata) {
  try {
    localStorage.setItem(STORAGE_KEYS.METADATA, JSON.stringify(metadata));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      throw new Error('STORAGE_FULL');
    }
    console.error('Failed to save metadata:', e);
  }
}

export function saveTemplateVersion(version) {
  localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSION, version);
}

// --- Clear Operations ---

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}
