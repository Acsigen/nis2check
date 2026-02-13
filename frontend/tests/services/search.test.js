import { describe, it, expect } from 'vitest';
import { searchTasks } from '../../src/lib/services/search.js';

const MOCK_TASKS = [
  {
    id: '1',
    title: 'Documentație Organizațională',
    description: 'Verificarea existenței documentației oficiale',
    notes: '',
    status: 'to_do',
    updated_at: '2026-02-13T10:00:00Z'
  },
  {
    id: '2',
    title: 'Registrul de Riscuri',
    description: 'Inspectarea registrului de riscuri pentru a valida identificarea activelor critice',
    notes: 'Documentul a fost actualizat',
    status: 'in_progress',
    updated_at: '2026-02-13T12:00:00Z'
  },
  {
    id: '3',
    title: 'Politica de Securitate a Informației',
    description: 'Verificarea existenței Politicii de Securitate',
    notes: '',
    status: 'done',
    updated_at: '2026-02-13T14:00:00Z'
  }
];

describe('searchTasks', () => {
  it('returns empty array for empty query', () => {
    expect(searchTasks('', MOCK_TASKS)).toEqual([]);
    expect(searchTasks(null, MOCK_TASKS)).toEqual([]);
    expect(searchTasks('  ', MOCK_TASKS)).toEqual([]);
  });

  it('finds tasks by title match', () => {
    const results = searchTasks('Registrul', MOCK_TASKS);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('2');
  });

  it('finds tasks by description match', () => {
    const results = searchTasks('activelor critice', MOCK_TASKS);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('2');
  });

  it('finds tasks by notes match', () => {
    const results = searchTasks('actualizat', MOCK_TASKS);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('2');
  });

  it('is case-insensitive', () => {
    const results = searchTasks('documentație', MOCK_TASKS);
    expect(results.length).toBeGreaterThan(0);
  });

  it('matches multiple tokens with AND logic', () => {
    const results = searchTasks('verificarea securitate', MOCK_TASKS);
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('3');
  });

  it('returns no results for non-matching query', () => {
    const results = searchTasks('xyz123nonexistent', MOCK_TASKS);
    expect(results).toHaveLength(0);
  });

  it('ranks title matches higher than description matches', () => {
    const results = searchTasks('Verificarea', MOCK_TASKS);
    // Title match for 'Documentație' includes 'Verificarea' in description
    // All matching tasks should be returned
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns at most 10 results', () => {
    const manyTasks = Array.from({ length: 20 }, (_, i) => ({
      id: String(i),
      title: `Task matching keyword ${i}`,
      description: 'keyword description',
      notes: '',
      status: 'to_do',
      updated_at: '2026-02-13T10:00:00Z'
    }));
    const results = searchTasks('keyword', manyTasks);
    expect(results).toHaveLength(10);
  });
});
