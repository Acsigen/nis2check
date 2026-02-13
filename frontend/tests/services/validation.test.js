import { describe, it, expect } from 'vitest';
import { validateImportData } from '../../src/lib/services/validation.js';

function makeValidExport() {
  return {
    version: '1.0.0',
    exported_at: '2026-02-13T10:00:00Z',
    data: {
      sections: [
        { id: '550e8400-e29b-41d4-a716-446655440001', section_title: 'Section 1', order: 1 }
      ],
      subsections: [
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          section_id: '550e8400-e29b-41d4-a716-446655440001',
          subsection_title: 'Sub 1',
          order: 1
        }
      ],
      tasks: [
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          title: 'Task 1',
          description: 'Desc 1',
          status: 'to_do',
          section_id: '550e8400-e29b-41d4-a716-446655440001',
          subsection_id: '550e8400-e29b-41d4-a716-446655440002',
          notes: '',
          created_at: '2026-02-13T10:00:00Z',
          updated_at: '2026-02-13T10:00:00Z',
          order: 1
        }
      ],
      metadata: {}
    }
  };
}

describe('validateImportData', () => {
  it('accepts valid import data', () => {
    const result = validateImportData(makeValidExport());
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('rejects null input', () => {
    const result = validateImportData(null);
    expect(result.valid).toBe(false);
  });

  it('rejects incompatible major version', () => {
    const data = makeValidExport();
    data.version = '2.0.0';
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('rejects missing data property', () => {
    const data = { version: '1.0.0' };
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects invalid task status', () => {
    const data = makeValidExport();
    data.data.tasks[0].status = 'invalid_status';
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects invalid UUID in task', () => {
    const data = makeValidExport();
    data.data.tasks[0].id = 'not-a-uuid';
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects task with missing section reference', () => {
    const data = makeValidExport();
    data.data.tasks[0].section_id = '550e8400-e29b-41d4-a716-446655449999';
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects task with missing subsection reference', () => {
    const data = makeValidExport();
    data.data.tasks[0].subsection_id = '550e8400-e29b-41d4-a716-446655449999';
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects missing required fields in section', () => {
    const data = makeValidExport();
    delete data.data.sections[0].section_title;
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });

  it('rejects notes exceeding 2000 characters', () => {
    const data = makeValidExport();
    data.data.tasks[0].notes = 'x'.repeat(2001);
    const result = validateImportData(data);
    expect(result.valid).toBe(false);
  });
});
