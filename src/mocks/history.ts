import type { Card, PricePoint, Prices } from '../api/types';
import { DAY_MS } from '../lib/dates';

const isInGap = (daysAgo: number) => daysAgo >= 20 && daysAgo <= 23;

export function isoDaysBefore(date: string, days: number): string {
  return new Date(Date.parse(date) - days * DAY_MS).toISOString().slice(0, 10);
}

export function mockHistory(card: Card, firstDate: string): PricePoint[] {
  const points: PricePoint[] = [];
  for (let daysAgo = 0; ; daysAgo += 1) {
    const date = isoDaysBefore(card.priceDate, daysAgo);
    if (date < firstDate) return points.reverse();
    if (!isInGap(daysAgo)) points.push({ date, prices: pricesOn(card, daysAgo) });
  }
}

export function mockChange7d(card: Card): Card['change7d'] {
  const before = pricesOn(card, 7);
  const changes: Record<string, number> = {};
  for (const [version, price] of Object.entries(card.prices)) {
    const old = before[version]?.market;
    if (old && price?.market !== undefined) {
      changes[version] = Math.round(((price.market - old) / old) * 1000) / 10;
    }
  }
  return Object.keys(changes).length > 0 ? changes : undefined;
}

function pricesOn(card: Card, daysAgo: number): Prices {
  const factor = wave(card.productId, daysAgo) / wave(card.productId, 0);
  const scale = (price?: number) =>
    price === undefined ? undefined : Math.max(0.01, Math.round(price * factor * 100) / 100);

  const prices: Prices = {};
  for (const [version, price] of Object.entries(card.prices)) {
    const market = scale(price?.market);
    const low = scale(price?.low);
    prices[version] = {
      ...(market !== undefined && { market }),
      ...(low !== undefined && { low }),
    };
  }
  return prices;
}

function wave(seed: number, day: number): number {
  return 1 + 0.15 * Math.sin(seed + day / 9) + 0.1 * Math.sin(seed + day / 31);
}
