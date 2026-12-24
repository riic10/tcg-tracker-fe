import { queryOptions, useQueries, useQuery } from '@tanstack/react-query';
import { ApiError, getJson } from './client';
import type { Card, CardSet, Game, HistoryRange, PricePoint } from './types';

export function useGames() {
  return useQuery({
    queryKey: ['games'],
    queryFn: ({ signal }) => getJson<Game[]>('/games', signal),
  });
}

export function useSets(categoryId: number) {
  return useQuery({
    queryKey: ['sets', categoryId],
    queryFn: ({ signal }) => getJson<CardSet[]>(`/games/${categoryId}/sets`, signal),
  });
}

export function useCards(groupId: number) {
  return useQuery({
    queryKey: ['cards', groupId],
    queryFn: ({ signal }) => getJson<Card[]>(`/sets/${groupId}/cards`, signal),
  });
}

export function useCard(productId: number) {
  return useQuery(cardQuery(productId));
}

export function useCardList(productIds: number[]) {
  const results = useQueries({ queries: productIds.map(cardQuery) });
  const failed = results.filter((result) => result.isError && !isNotFound(result.error));

  return {
    cards: results.flatMap((result) => result.data ?? []),
    untrackedIds: productIds.filter((_, index) => isNotFound(results[index]?.error)),
    isPending: results.some((result) => result.isPending),
    error: failed[0]?.error,
    retry: () => failed.forEach((result) => void result.refetch()),
  };
}

export function useHistory(productId: number, range: HistoryRange) {
  return useQuery({
    queryKey: ['history', productId, range],
    queryFn: ({ signal }) =>
      getJson<PricePoint[]>(`/cards/${productId}/history?range=${range}`, signal),
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === productId ? previous : undefined,
  });
}

function cardQuery(productId: number) {
  return queryOptions({
    queryKey: ['card', productId],
    queryFn: ({ signal }) => getJson<Card>(`/cards/${productId}`, signal),
  });
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}
