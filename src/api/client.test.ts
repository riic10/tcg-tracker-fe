import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { server } from '../test/server';
import { ApiError, getJson } from './client';

test('requests the path under /api and returns the JSON', async () => {
  server.use(http.get('/api/games', () => HttpResponse.json([{ categoryId: 3, name: 'Pokemon' }])));

  await expect(getJson('/games')).resolves.toEqual([{ categoryId: 3, name: 'Pokemon' }]);
});

test.each([404, 500])('throws an ApiError with status %i', async (status) => {
  server.use(http.get('/api/cards/1', () => HttpResponse.json({ error: 'message' }, { status })));

  const error = await getJson('/cards/1').catch((e: unknown) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status });
});

test('a network failure is not an ApiError', async () => {
  server.use(http.get('/api/games', () => HttpResponse.error()));

  const error = await getJson('/games').catch((e: unknown) => e);

  expect(error).toBeInstanceOf(Error);
  expect(error).not.toBeInstanceOf(ApiError);
});

test('stops when the request is cancelled', async () => {
  server.use(http.get('/api/games', () => HttpResponse.json([])));

  await expect(getJson('/games', AbortSignal.abort())).rejects.toMatchObject({
    name: 'AbortError',
  });
});
