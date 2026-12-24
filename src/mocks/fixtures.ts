import type { Card, CardSet, Game } from '../api/types';
import data from './fixtures.json';
import { isoDaysBefore, mockChange7d } from './history';

export const TODAY = new Date().toISOString().slice(0, 10);
export const STALE_CARD_ID = 653117;

export const games: Game[] = data.games;
export const sets: CardSet[] = data.sets;
export const cards: Card[] = (data.cards as Card[]).map((card) =>
  card.productId === STALE_CARD_ID
    ? { ...card, priceDate: isoDaysBefore(TODAY, 10) }
    : { ...card, priceDate: TODAY, change7d: mockChange7d(card) },
);
