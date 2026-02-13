import { STORAGE_KEYS, APP_VERSION } from './keys.js';
import { secureGetItem, secureSetItem, getStorageUsage } from '../utils/crypto.js';

// --- Read Operations ---

export function isInitialized() {
  return localStorage.getItem(STORAGE_KEYS.INITIALIZED) === 'true';
}

// Generic secure load function (Finding #2: integrity validation)
async function secureLoad(key, defaultValue = []) {
  try {
    const data = await secureGetItem(key);
    return data !== null ? data : defaultValue;
  } catch (e) {
    if (e.message === 'DATA_INTEGRITY_VIOLATION') {
      console.error(`Data integrity violation detected for ${key}`);
      throw e; // Propagate to caller for user notification
    }
    console.error(`Failed to load ${key} from localStorage:`, e);
    return defaultValue;
  }
}

export async function loadSections() {
  return secureLoad(STORAGE_KEYS.SECTIONS, []);
}

export async function loadSubsections() {
  return secureLoad(STORAGE_KEYS.SUBSECTIONS, []);
}

export async function loadTasks() {
  return secureLoad(STORAGE_KEYS.TASKS, []);
}

export async function loadMetadata() {
  return secureLoad(STORAGE_KEYS.METADATA, null);
}

// --- Write Operations ---

export function setInitialized() {
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  localStorage.setItem(STORAGE_KEYS.VERSION, APP_VERSION);
}

// Generic secure save with quota check (Finding #2)
async function secureSave(key, data) {
  // Check quota before save (Finding #2)
  const usage = getStorageUsage();
  if (usage.usagePercent > 80) {
    console.warn('localStorage usage above 80%:', usage);
  }
  if (usage.remainingBytes < 100000) { // Less than 100KB remaining
    throw new Error('STORAGE_QUOTA_WARNING');
  }

  try {
    await secureSetItem(key, data);
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      throw new Error('STORAGE_FULL');
    }
    console.error(`Failed to save ${key}:`, e);
    throw e;
  }
}

export async function saveSections(sections) {
  return secureSave(STORAGE_KEYS.SECTIONS, sections);
}

export async function saveSubsections(subsections) {
  return secureSave(STORAGE_KEYS.SUBSECTIONS, subsections);
}

export async function saveTasks(tasks) {
  return secureSave(STORAGE_KEYS.TASKS, tasks);
}

export async function saveMetadata(metadata) {
  return secureSave(STORAGE_KEYS.METADATA, metadata);
}

export function saveTemplateVersion(version) {
  localStorage.setItem(STORAGE_KEYS.TEMPLATE_VERSION, version);
}

// --- Clear Operations ---

export function clearAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}
