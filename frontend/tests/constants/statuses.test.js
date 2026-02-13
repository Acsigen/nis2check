import { describe, it, expect } from 'vitest';
import { TASK_STATUS, STATUS_LABELS, STATUS_ORDER, STATUS_COLORS, VALID_STATUSES } from '../../src/lib/constants/statuses.js';

describe('Status constants', () => {
  it('defines all four statuses', () => {
    expect(TASK_STATUS.TO_DO).toBe('to_do');
    expect(TASK_STATUS.IN_PROGRESS).toBe('in_progress');
    expect(TASK_STATUS.TO_BE_REVIEWED).toBe('to_be_reviewed');
    expect(TASK_STATUS.DONE).toBe('done');
  });

  it('has labels for all statuses', () => {
    Object.values(TASK_STATUS).forEach(status => {
      expect(STATUS_LABELS[status]).toBeTruthy();
    });
  });

  it('has colors for all statuses', () => {
    Object.values(TASK_STATUS).forEach(status => {
      expect(STATUS_COLORS[status]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  it('STATUS_ORDER contains all four statuses', () => {
    expect(STATUS_ORDER).toHaveLength(4);
    expect(STATUS_ORDER).toContain(TASK_STATUS.TO_DO);
    expect(STATUS_ORDER).toContain(TASK_STATUS.IN_PROGRESS);
    expect(STATUS_ORDER).toContain(TASK_STATUS.TO_BE_REVIEWED);
    expect(STATUS_ORDER).toContain(TASK_STATUS.DONE);
  });

  it('VALID_STATUSES is a Set with all statuses', () => {
    expect(VALID_STATUSES.size).toBe(4);
    expect(VALID_STATUSES.has('to_do')).toBe(true);
    expect(VALID_STATUSES.has('invalid')).toBe(false);
  });
});
