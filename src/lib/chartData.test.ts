import { expect, test } from 'vitest';
import type { PricePoint } from '../api/types';
import { isLonePoint, pickTicks, toChartData } from './chartData';

const day = (date: string, market?: number): PricePoint => ({ date, prices: { Normal: { market } } });
const pricesOf = (history: PricePoint[], version = 'Normal') =>
  toChartData(history, version).map(({ price }) => price);

test('missing days and missing prices become empty points', () => {
  const data = toChartData(
    [day('2026-12-01', 1), day('2026-12-04', 4), day('2026-12-05'), day('2026-12-06', 0)],
    'Normal',
  );

  expect(data.map(({ price }) => price)).toEqual([1, null, null, 4, null, 0]);
  expect(data[1]?.time).toBe(Date.UTC(2026, 11, 2));
});

test('starts and ends at the first and last price', () => {
  expect(pricesOf([day('2026-12-01'), day('2026-12-02', 2), day('2026-12-03')])).toEqual([2]);
});

test('stays one point per day when clocks change', () => {
  expect(pricesOf([day('2026-03-07', 1), day('2026-03-09', 3)])).toEqual([1, null, 3]);
});

test('is empty for a version with no market prices', () => {
  expect(pricesOf([day('2026-12-01', 1)], 'Foil')).toEqual([]);
  expect(pricesOf([])).toEqual([]);
});

test('finds points with no neighbour to draw a line to', () => {
  const data = [1, null, 3, 4].map((price, time) => ({ time, price }));

  expect(data.map((_, index) => isLonePoint(data, index))).toEqual([true, false, false, false]);
});

test('spreads ticks from the first day to the last', () => {
  const data = Array.from({ length: 11 }, (_, time) => ({ time, price: 1 }));

  expect(pickTicks(data, 3)).toEqual([0, 5, 10]);
  expect(pickTicks(data.slice(0, 2), 5)).toEqual([0, 1]);
  expect(pickTicks(data.slice(0, 1), 5)).toEqual([0]);
  expect(pickTicks([], 5)).toEqual([]);
});
