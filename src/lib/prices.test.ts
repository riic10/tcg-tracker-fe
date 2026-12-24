import { expect, test } from 'vitest';
import type { Card } from '../api/types';
import {
  defaultVersion,
  filterCards,
  formatAxisPrice,
  formatChange,
  formatPrice,
  mainChange,
  mainPrice,
  sortCards,
  versionsOf,
} from './prices';

function card(name: string, details: Partial<Card> = {}): Card {
  return {
    productId: 1,
    groupId: 1,
    categoryId: 1,
    name,
    prices: {},
    priceDate: '2026-12-24',
    ...details,
  };
}

const names = (cards: Card[]) => cards.map(({ name }) => name);

test('versions are listed Normal first, then alphabetically', () => {
  expect(versionsOf({ 'Reverse Holofoil': {}, Normal: {}, Holofoil: {} })).toEqual([
    'Normal',
    'Holofoil',
    'Reverse Holofoil',
  ]);
});

test.each([
  ['Normal even when Foil is worth more', { Foil: { market: 90 }, Normal: { market: 1 } }, 'Normal'],
  ['a priced version over an unpriced Normal', { Normal: { low: 1 }, Foil: { market: 2 } }, 'Foil'],
  ['Normal when nothing has a market price', { Foil: { low: 2 }, Normal: { low: 1 } }, 'Normal'],
  ['a version worth $0 as priced', { Foil: { market: 0 }, Holofoil: { market: 5 } }, 'Foil'],
  ['nothing when there are no versions', {}, undefined],
])('defaultVersion picks %s', (_case, prices, expected) => {
  expect(defaultVersion(prices)).toBe(expected);
});

test('the main price and change come from the same version', () => {
  const both = card('Both', {
    prices: { Normal: { low: 1 }, Foil: { market: 8 } },
    change7d: { Normal: 50, Foil: -2 },
  });

  expect([mainPrice(both), mainChange(both)]).toEqual([8, -2]);
  expect([mainPrice(card('None')), mainChange(card('None'))]).toEqual([undefined, undefined]);
});

test('formats prices, and a missing price is not $0', () => {
  expect([1234.5, 0.06, 0, undefined].map(formatPrice)).toEqual(['$1,234.50', '$0.06', '$0.00', '–']);
});

test('axis prices are not rounded to a wrong cent', () => {
  expect([0, 0.025, 0.1, 1200].map(formatAxisPrice)).toEqual(['$0', '$0.025', '$0.10', '$1,200']);
});

test('formats changes with a sign', () => {
  expect([4.5, -12, 0, 1250.3, undefined].map(formatChange)).toEqual([
    '+4.5%',
    '-12.0%',
    '0.0%',
    '+1,250.3%',
    '–',
  ]);
});

test('sorts by price, highest first, with missing prices last', () => {
  const cards = [
    card('Unpriced', { prices: { Normal: { low: 99 } } }),
    card('Cheap', { prices: { Normal: { market: 2 } } }),
    card('Free', { prices: { Normal: { market: 0 } } }),
    card('Dear', { prices: { Normal: { market: 10 } } }),
  ];

  expect(names(sortCards(cards, 'price'))).toEqual(['Dear', 'Cheap', 'Free', 'Unpriced']);
  expect(names(cards)).toEqual(['Unpriced', 'Cheap', 'Free', 'Dear']);
});

test('sorts by change, biggest rise first, with missing changes last', () => {
  const prices = { Normal: { market: 1 } };
  const cards = [
    card('Unknown', { prices }),
    card('Fell', { prices, change7d: { Normal: -5 } }),
    card('Rose', { prices, change7d: { Normal: 5 } }),
    card('Flat', { prices, change7d: { Normal: 0 } }),
  ];

  expect(names(sortCards(cards, 'change'))).toEqual(['Rose', 'Flat', 'Fell', 'Unknown']);
});

test('sorts by card number as a number, with missing numbers last', () => {
  const cards = [undefined, '100/298', '20/298', '003/298'].map((number) =>
    card(number ?? 'None', { number }),
  );

  expect(names(sortCards(cards, 'number'))).toEqual(['003/298', '20/298', '100/298', 'None']);
});

test('searches names and numbers, ignoring case and outer spaces', () => {
  const cards = [card('Umbreon ex', { number: '161/131' }), card('Exeggcute')];

  expect(names(filterCards(cards, ' UMBREON '))).toEqual(['Umbreon ex']);
  expect(names(filterCards(cards, '161'))).toEqual(['Umbreon ex']);
  expect(names(filterCards(cards, ''))).toEqual(['Umbreon ex', 'Exeggcute']);
  expect(filterCards(cards, 'pikachu')).toEqual([]);
});
