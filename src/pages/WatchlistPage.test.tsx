import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { renderApp } from '../test/renderApp';
import { server } from '../test/server';

const EXEGGCUTE = 610356;
const UMBREON = 610516;
const save = (...ids: number[]) => localStorage.setItem('watchlist', JSON.stringify(ids));
const tileNames = () =>
  [...document.querySelectorAll('.card-tile .card-name')].map((name) => name.textContent);

test('a starred card is on the watchlist after a reload, until it is removed', async () => {
  renderApp(`/cards/${EXEGGCUTE}`);
  fireEvent.click(await screen.findByRole('button', { name: 'Add to watchlist' }));
  expect(screen.getByRole('button', { name: 'Remove from watchlist' })).toBeTruthy();
  cleanup();

  renderApp('/');
  fireEvent.click(screen.getByRole('link', { name: 'Watchlist' }));
  await waitFor(() => expect(tileNames()).toEqual(['Exeggcute']));

  fireEvent.click(screen.getByRole('link', { name: /Exeggcute/ }));
  fireEvent.click(await screen.findByRole('button', { name: 'Remove from watchlist' }));
  fireEvent.click(screen.getByRole('link', { name: 'Watchlist' }));
  expect(screen.getByText(/No saved cards yet/)).toBeTruthy();
});

test('shows the cards in saved order', async () => {
  save(UMBREON, EXEGGCUTE);
  renderApp('/watchlist');

  await waitFor(() => expect(tileNames()).toEqual(['Umbreon ex - 161/131', 'Exeggcute']));
});

test('offers to remove a card that is no longer tracked', async () => {
  save(999, EXEGGCUTE);
  renderApp('/watchlist');

  fireEvent.click(await screen.findByRole('button', { name: 'Remove them' }));

  expect(tileNames()).toEqual(['Exeggcute']);
  expect(screen.queryByText(/no longer tracked/)).toBeNull();
  expect(localStorage.getItem('watchlist')).toBe(`[${EXEGGCUTE}]`);
});

test('one failed card does not hide the others or lose its place', async () => {
  save(UMBREON, EXEGGCUTE);
  server.use(http.get(`/api/cards/${UMBREON}`, () => new HttpResponse(null, { status: 500 })));
  renderApp('/watchlist');
  const retry = await screen.findByRole('button', { name: 'Try again' });
  expect(tileNames()).toEqual(['Exeggcute']);

  server.resetHandlers();
  fireEvent.click(retry);

  await waitFor(() => expect(tileNames()).toEqual(['Umbreon ex - 161/131', 'Exeggcute']));
});
