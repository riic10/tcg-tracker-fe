export const DAY_MS = 24 * 60 * 60 * 1000;

export function formatDate(date: string | number): string {
  return new Date(date).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
}

export function formatAxisDate(time: number, isLongRange: boolean): string {
  return new Date(time).toLocaleDateString('en-US', {
    month: 'short',
    ...(isLongRange ? { year: 'numeric' } : { day: 'numeric' }),
    timeZone: 'UTC',
  });
}

export function daysSince(isoDate: string): number {
  return Math.floor((Date.now() - Date.parse(isoDate)) / DAY_MS);
}
