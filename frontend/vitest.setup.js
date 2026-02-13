/**
 * Vitest setup file - configures test environment
 */

// Mock localStorage and sessionStorage for jsdom environment
const createStorageMock = () => {
  const storage = new Map();

  return {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: (key) => storage.delete(key),
    clear: () => storage.clear(),
    get length() {
      return storage.size;
    },
    key: (index) => {
      const keys = Array.from(storage.keys());
      return keys[index] ?? null;
    }
  };
};

// Assign mocks to global objects
global.localStorage = createStorageMock();
global.sessionStorage = createStorageMock();

// Reset storage before each test
import { beforeEach } from 'vitest';

beforeEach(() => {
  global.localStorage.clear();
  global.sessionStorage.clear();
});
