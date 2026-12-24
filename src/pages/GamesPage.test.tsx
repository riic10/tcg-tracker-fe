import { fireEvent, screen } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { renderApp } from '../test/renderApp';
import { server } from '../test/server';

test('shows a logo where there is one and the name otherwise', async () => {
  renderApp('/games');
  expect(screen.getByRole('status').textContent).toBe('Loading…');

  const pokemon = await screen.findByRole('link', { name: 'Pokemon' });
  expect(pokemon.querySelector('img')).toBeTruthy();
  const riftbound = screen.getByRole('link', { name: 'Riftbound' });
  expect(riftbound.querySelector('img')).toBeNull();
  expect(riftbound.getAttribute('href')).toBe('/games/89');
});

test('recovers when a retry succeeds', async () => {
  server.use(http.get('/api/games', () => HttpResponse.json({ error: 'down' }, { status: 500 })));
  renderApp('/games');
  const retry = await screen.findByRole('button', { name: 'Try again' });

  server.resetHandlers();
  fireEvent.click(retry);

  expect(await screen.findByRole('link', { name: 'Pokemon' })).toBeTruthy();
});
