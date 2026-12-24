import { expect, test } from 'vitest';
import { formatAxisDate, formatDate } from './dates';

test('shows the calendar date in every time zone', () => {
  expect(formatDate('2025-01-17')).toBe('Jan 17, 2025');
});

test('axis dates show the year only for long ranges', () => {
  const time = Date.UTC(2025, 0, 1);

  expect(formatAxisDate(time, false)).toBe('Jan 1');
  expect(formatAxisDate(time, true)).toBe('Jan 2025');
});
