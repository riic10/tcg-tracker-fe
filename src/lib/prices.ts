import type { Card, Prices } from '../api/types';

export const CARD_SORTS = ['price', 'change', 'number'] as const;
export type CardSort = (typeof CARD_SORTS)[number];

const NO_VALUE = '–';
const priceFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const axisPriceFormat = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 3,
  trailingZeroDisplay: 'stripIfInteger',
});
const changeFormat = new Intl.NumberFormat('en-US', {
  style: 'percent',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});
const numberOrder = new Intl.Collator('en', { numeric: true });

export function versionsOf(prices: Prices): string[] {
  return Object.keys(prices).sort(
    (a, b) => Number(b === 'Normal') - Number(a === 'Normal') || a.localeCompare(b),
  );
}

export function defaultVersion(prices: Prices): string | undefined {
  const versions = versionsOf(prices);
  return versions.find((version) => prices[version]?.market !== undefined) ?? versions[0];
}

export function mainPrice(card: Card): number | undefined {
  return card.prices[defaultVersion(card.prices) ?? '']?.market;
}

export function mainChange(card: Card): number | undefined {
  return card.change7d?.[defaultVersion(card.prices) ?? ''];
}

export function formatPrice(price: number | undefined): string {
  return price === undefined ? NO_VALUE : priceFormat.format(price);
}

export function formatAxisPrice(price: number): string {
  return axisPriceFormat.format(price);
}

export function formatChange(percent: number | undefined): string {
  return percent === undefined ? NO_VALUE : changeFormat.format(percent / 100);
}

export function sortCards(cards: Card[], sort: CardSort): Card[] {
  if (sort === 'number') {
    return sortBy(cards, (card) => card.number, numberOrder.compare);
  }
  return sortBy(cards, sort === 'price' ? mainPrice : mainChange, (a, b) => b - a);
}

export function filterCards(cards: Card[], text: string): Card[] {
  const wanted = text.trim().toLowerCase();
  return cards.filter((card) =>
    [card.name, card.number].some((field) => field?.toLowerCase().includes(wanted)),
  );
}

function sortBy<T>(
  cards: Card[],
  valueOf: (card: Card) => T | undefined,
  compare: (a: T, b: T) => number,
): Card[] {
  return cards.toSorted((cardA, cardB) => {
    const a = valueOf(cardA);
    const b = valueOf(cardB);
    if (a === undefined || b === undefined) {
      return Number(a === undefined) - Number(b === undefined);
    }
    return compare(a, b);
  });
}
