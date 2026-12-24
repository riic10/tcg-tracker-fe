import { expect, test } from 'vitest';
import { getJson } from '../api/client';
import type { Card, CardSet, Game, PricePoint } from '../api/types';
import { STALE_CARD_ID, TODAY, cards } from './fixtures';
import { isoDaysBefore } from './history';

const EXEGGCUTE = 610356;
const history = (id: number, range: string) =>
  getJson<PricePoint[]>(`/cards/${id}/history?range=${range}`);

test('every game has sets and every set has cards', async () => {
  for (const game of await getJson<Game[]>('/games')) {
    for (const set of await getJson<CardSet[]>(`/games/${game.categoryId}/sets`)) {
      const found = await getJson<Card[]>(`/sets/${set.groupId}/cards`);
      expect(found.every((card) => card.groupId === set.groupId)).toBe(true);
    }
  }
});

test('includes the awkward cards that real data has', () => {
  expect(cards.some((card) => card.number === undefined)).toBe(true);
  expect(cards.some((card) => card.rarity === undefined)).toBe(true);
  expect(cards.some((card) => card.change7d === undefined)).toBe(true);
  expect(cards.some((card) => card.priceDate < TODAY)).toBe(true);
  expect(
    cards.some((card) => Object.values(card.prices).some((price) => price?.market === undefined)),
  ).toBe(true);
});

test('history is oldest first, ends at the current price and has a gap', async () => {
  const card = await getJson<Card>(`/cards/${EXEGGCUTE}`);
  const points = await history(EXEGGCUTE, '3m');
  const dates = points.map((point) => point.date);

  expect(dates).toEqual(dates.toSorted());
  expect(dates[0]).toBe(isoDaysBefore(TODAY, 90));
  expect(dates).not.toContain(isoDaysBefore(TODAY, 21));
  expect(points.at(-1)).toEqual({ date: card.priceDate, prices: card.prices });
});

test('the 7-day change agrees with the history', async () => {
  const card = await getJson<Card>(`/cards/${EXEGGCUTE}`);
  const old = (await history(EXEGGCUTE, '2w')).find(
    (point) => point.date === isoDaysBefore(TODAY, 7),
  );
  const before = old?.prices.Normal?.market ?? NaN;
  const now = card.prices.Normal?.market ?? NaN;

  expect(card.change7d?.Normal).toBeCloseTo(((now - before) / before) * 100, 1);
});

test('a card that stopped being priced has no recent history', async () => {
  const points = await history(STALE_CARD_ID, '2w');
  expect(points.at(-1)?.date).toBe(isoDaysBefore(TODAY, 10));
});

test.each([
  ['/games/999/sets', 404],
  ['/sets/abc/cards', 404],
  ['/cards/999', 404],
  ['/cards/999/history?range=2w', 404],
  [`/cards/${EXEGGCUTE}/history`, 400],
  [`/cards/${EXEGGCUTE}/history?range=5y`, 400],
])('%s fails with %i', async (path, status) => {
  await expect(getJson(path)).rejects.toMatchObject({ status });
});
