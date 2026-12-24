export interface Game {
  categoryId: number;
  name: string;
}

export interface CardSet {
  groupId: number;
  categoryId: number;
  name: string;
  abbreviation?: string;
  releaseDate: string;
}

export interface Price {
  market?: number;
  low?: number;
}

/** Prices by version, such as "Normal" or "Foil". */
export type Prices = Partial<Record<string, Price>>;

export interface Card {
  productId: number;
  groupId: number;
  categoryId: number;
  name: string;
  number?: string;
  rarity?: string;
  imageUrl?: string;
  productUrl?: string;
  prices: Prices;
  priceDate: string;
  change7d?: Partial<Record<string, number>>;
}

export interface PricePoint {
  date: string;
  prices: Prices;
}

export const HISTORY_RANGES = ['2w', '3m', '1y', 'all'] as const;
export type HistoryRange = (typeof HISTORY_RANGES)[number];
