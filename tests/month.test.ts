import { describe, expect, it } from 'vitest';
import { formatMonth, monthLabel, parseMonth } from '../src/lib/month';

describe('month values', () => {
  it('converts between YYYY-MM strings and the first day of the month', () => {
    const date = parseMonth('2025-11');
    expect(date?.getFullYear()).toBe(2025);
    expect(date?.getMonth()).toBe(10);
    expect(date?.getDate()).toBe(1);
    expect(formatMonth(new Date(2024, 2, 31))).toBe('2024-03');
    expect(formatMonth(new Date(2024, 11, 1))).toBe('2024-12');
  });
  it('rejects values that are not a real month', () => {
    for (const value of ['', '2025', '2025-13', '2025-00', '25-11', '2025-1', 'nov 2025'])
      expect(parseMonth(value)).toBeUndefined();
  });
  it('labels a month for display, falling back to the given text when empty', () => {
    expect(monthLabel('2025-11', 'en', 'Present')).toBe('Nov 2025');
    expect(monthLabel('2025-11', 'ro', 'Prezent')).toBe('nov. 2025');
    expect(monthLabel('', 'en', 'Present')).toBe('Present');
  });
});
