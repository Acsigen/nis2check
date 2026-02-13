import { describe, it, expect } from 'vitest';
import { formatDate, formatDateTime, formatRelativeTime, formatDateForFilename, nowISO, isValidISO8601 } from '../../src/lib/utils/date.js';

describe('Date utils', () => {
  describe('formatDate', () => {
    it('formats an ISO date string to ro-RO locale', () => {
      const result = formatDate('2026-02-13T10:00:00Z');
      expect(result).toContain('2026');
      expect(result).toContain('13');
    });

    it('returns empty string for falsy input', () => {
      expect(formatDate('')).toBe('');
      expect(formatDate(null)).toBe('');
      expect(formatDate(undefined)).toBe('');
    });
  });

  describe('formatDateTime', () => {
    it('includes time in the output', () => {
      const result = formatDateTime('2026-02-13T10:30:00Z');
      expect(result).toContain('2026');
    });

    it('returns empty string for falsy input', () => {
      expect(formatDateTime('')).toBe('');
    });
  });

  describe('formatRelativeTime', () => {
    it('returns "acum" for very recent timestamps', () => {
      const result = formatRelativeTime(new Date().toISOString());
      expect(result).toBe('acum');
    });

    it('returns empty string for falsy input', () => {
      expect(formatRelativeTime('')).toBe('');
    });
  });

  describe('formatDateForFilename', () => {
    it('formats date as YYYY-MM-DD_HHmmss', () => {
      const date = new Date(2026, 1, 13, 14, 30, 45);
      const result = formatDateForFilename(date);
      expect(result).toBe('2026-02-13_143045');
    });
  });

  describe('nowISO', () => {
    it('returns a valid ISO 8601 string', () => {
      const result = nowISO();
      expect(isValidISO8601(result)).toBe(true);
    });
  });

  describe('isValidISO8601', () => {
    it('validates correct ISO 8601 strings', () => {
      expect(isValidISO8601('2026-02-13T10:00:00Z')).toBe(true);
      expect(isValidISO8601('2026-02-13T10:00:00.000Z')).toBe(true);
    });

    it('rejects invalid values', () => {
      expect(isValidISO8601('not-a-date')).toBe(false);
      expect(isValidISO8601(null)).toBe(false);
      expect(isValidISO8601(123)).toBe(false);
    });
  });
});
