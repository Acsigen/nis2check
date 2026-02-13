import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  isInitialized,
  setInitialized,
  loadTasks,
  saveTasks,
  loadSections,
  saveSections,
  loadSubsections,
  saveSubsections,
  loadMetadata,
  saveMetadata,
  clearAll
} from '../../src/lib/repository/storage.js';

describe('Storage repository', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('isInitialized', () => {
    it('returns false when not initialized', () => {
      expect(isInitialized()).toBe(false);
    });

    it('returns true after setInitialized', () => {
      setInitialized();
      expect(isInitialized()).toBe(true);
    });
  });

  describe('loadTasks / saveTasks', () => {
    it('returns empty array when no data', () => {
      expect(loadTasks()).toEqual([]);
    });

    it('saves and loads tasks', () => {
      const tasks = [
        { id: '1', title: 'Test', status: 'to_do' },
        { id: '2', title: 'Test 2', status: 'done' }
      ];
      saveTasks(tasks);
      expect(loadTasks()).toEqual(tasks);
    });

    it('returns empty array on corrupted data', () => {
      localStorage.setItem('nis2check_tasks', '{invalid json');
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(loadTasks()).toEqual([]);
      consoleSpy.mockRestore();
    });
  });

  describe('loadSections / saveSections', () => {
    it('returns empty array when no data', () => {
      expect(loadSections()).toEqual([]);
    });

    it('saves and loads sections', () => {
      const sections = [{ id: '1', section_title: 'Test' }];
      saveSections(sections);
      expect(loadSections()).toEqual(sections);
    });
  });

  describe('loadSubsections / saveSubsections', () => {
    it('returns empty array when no data', () => {
      expect(loadSubsections()).toEqual([]);
    });

    it('saves and loads subsections', () => {
      const subsections = [{ id: '1', section_id: '2', subsection_title: 'Test' }];
      saveSubsections(subsections);
      expect(loadSubsections()).toEqual(subsections);
    });
  });

  describe('loadMetadata / saveMetadata', () => {
    it('returns null when no data', () => {
      expect(loadMetadata()).toBeNull();
    });

    it('saves and loads metadata', () => {
      const metadata = { total_tasks: 10, completed_tasks: 5 };
      saveMetadata(metadata);
      expect(loadMetadata()).toEqual(metadata);
    });
  });

  describe('clearAll', () => {
    it('clears all nis2check keys', () => {
      setInitialized();
      saveTasks([{ id: '1' }]);
      saveSections([{ id: '2' }]);

      clearAll();

      expect(isInitialized()).toBe(false);
      expect(loadTasks()).toEqual([]);
      expect(loadSections()).toEqual([]);
    });

    it('does not clear non-nis2check keys', () => {
      localStorage.setItem('other_key', 'value');
      clearAll();
      expect(localStorage.getItem('other_key')).toBe('value');
    });
  });
});
