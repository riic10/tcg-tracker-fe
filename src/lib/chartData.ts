import type { PricePoint } from '../api/types';
import { DAY_MS } from './dates';

export interface ChartPoint {
  time: number;
  price: number | null;
}

export function toChartData(history: PricePoint[], version: string): ChartPoint[] {
  const priceByTime = new Map<number, number>();
  for (const { date, prices } of history) {
    const market = prices[version]?.market;
    if (market !== undefined) priceByTime.set(Date.parse(date), market);
  }
  if (priceByTime.size === 0) return [];

  const times = [...priceByTime.keys()];
  const first = Math.min(...times);
  const days = (Math.max(...times) - first) / DAY_MS;
  return Array.from({ length: days + 1 }, (_, day) => {
    const time = first + day * DAY_MS;
    return { time, price: priceByTime.get(time) ?? null };
  });
}

export function isLonePoint(data: ChartPoint[], index: number): boolean {
  const priceAt = (i: number) => data[i]?.price ?? null;
  return priceAt(index) !== null && priceAt(index - 1) === null && priceAt(index + 1) === null;
}

export function pickTicks(data: ChartPoint[], count: number): number[] {
  const last = data.length - 1;
  const steps = Math.min(count - 1, last);
  const indexes = Array.from({ length: steps + 1 }, (_, i) =>
    steps === 0 ? 0 : Math.round((i * last) / steps),
  );
  return indexes.flatMap((index) => data[index]?.time ?? []);
}
