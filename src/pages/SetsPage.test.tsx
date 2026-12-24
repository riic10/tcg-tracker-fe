import { screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { renderApp } from '../test/renderApp';
import { server } from '../test/server';

test('lists the sets newest first when opened directly', async () => {
  renderApp('/games/89');

  expect(await screen.findByRole('heading', { name: 'Riftbound' })).toBeTruthy();
  const links = within(screen.getByRole('main')).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual([
    '← All games',
    'RadianceOct 23, 2026',
    'VendettaJul 31, 2026',
    'UnleashedMay 8, 2026',
    'SpiritforgedFeb 13, 2026',
    'OriginsOct 31, 2025',
  ]);
  expect(links[1]?.getAttribute('href')).toBe('/games/89/sets/24819');
});

test('still lists the sets if the game names fail to load', async () => {
  server.use(http.get('/api/games', () => HttpResponse.json({ error: 'down' }, { status: 500 })));
  renderApp('/games/89');

  expect(await screen.findByRole('heading', { name: 'Sets' })).toBeTruthy();
});

test('shows not found for a game that is not tracked', async () => {
  renderApp('/games/999');

  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
});

test.each(['abc', '0', '-3', '3.5', '1e3'])('rejects the ID %s without a request', (id) => {
  renderApp(`/games/${id}`);

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
});
