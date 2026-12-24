import { QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, delay, http } from 'msw';
import type { ReactNode } from 'react';
import { expect, test } from 'vitest';
import { server } from '../test/server';
import { ApiError } from './client';
import { useCard, useCards, useGames, useHistory, useSets } from './queries';
import { createQueryClient, shouldRetry } from './queryClient';
import type { HistoryRange } from './types';

function createWrapper() {
  const client = createQueryClient();
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

test.each<[string, () => { data: unknown }, string]>([
  ['useGames', () => useGames(), '/api/games'],
  ['useSets', () => useSets(3), '/api/games/3/sets'],
  ['useCards', () => useCards(23821), '/api/sets/23821/cards'],
  ['useCard', () => useCard(610356), '/api/cards/610356'],
  ['useHistory', () => useHistory(610356, '3m'), '/api/cards/610356/history?range=3m'],
])('%s requests the right URL', async (_name, useHook, expected) => {
  server.use(
    http.get('/api/*', ({ request }) => {
      const { pathname, search } = new URL(request.url);
      return HttpResponse.json(pathname + search);
    }),
  );

  const { result } = renderHook(useHook, { wrapper: createWrapper() });

  await waitFor(() => expect(result.current.data).toBe(expected));
});

test('a missing card is requested only once', async () => {
  let requests = 0;
  server.use(
    http.get('/api/cards/1', () => {
      requests += 1;
      return HttpResponse.json({ error: 'not found' }, { status: 404 });
    }),
  );

  const { result } = renderHook(() => useCard(1), { wrapper: createWrapper() });

  await waitFor(() => expect(result.current.error).toBeInstanceOf(ApiError));
  expect(requests).toBe(1);
});

test('retries errors that may pass twice, and the rest never', () => {
  for (const error of [
    new ApiError(500, '/games'),
    new ApiError(429, '/games'),
    new TypeError('Failed to fetch'),
  ]) {
    expect([0, 1, 2].map((count) => shouldRetry(count, error))).toEqual([true, true, false]);
  }
  expect(shouldRetry(0, new ApiError(404, '/cards/1'))).toBe(false);
  expect(shouldRetry(0, new ApiError(400, '/cards/1'))).toBe(false);
});

test('keeps the old chart while a new range loads, but not for a new card', async () => {
  server.use(
    http.get('/api/cards/:id/history', async ({ params, request }) => {
      await delay(50);
      return HttpResponse.json(`${params.id} ${new URL(request.url).searchParams.get('range')}`);
    }),
  );
  const { result, rerender } = renderHook(
    ({ id, range }: { id: number; range: HistoryRange }) => useHistory(id, range),
    { wrapper: createWrapper(), initialProps: { id: 1, range: '2w' } },
  );
  await waitFor(() => expect(result.current.data).toBe('1 2w'));

  rerender({ id: 1, range: '3m' });
  expect(result.current.data).toBe('1 2w');
  await waitFor(() => expect(result.current.data).toBe('1 3m'));

  rerender({ id: 2, range: '3m' });
  expect(result.current.data).toBeUndefined();
});
