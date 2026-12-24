import { fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, test } from 'vitest';
import { cards } from '../mocks/fixtures';
import { renderApp } from '../test/renderApp';
import { server } from '../test/server';

const PRISMATIC = '/games/3/sets/23821';
const setCards = cards.filter((card) => card.groupId === 23821);

const tiles = () => [...document.querySelectorAll('.card-tile')];
const tileNames = () => tiles().map((tile) => tile.querySelector('.card-name')?.textContent);

test('shows every card in the set, highest price first', async () => {
  renderApp(PRISMATIC);

  expect(await screen.findByRole('heading', { name: 'SV: Prismatic Evolutions' })).toBeTruthy();
  expect(tiles()).toHaveLength(setCards.length);
  const prices = tiles().map((tile) =>
    Number(tile.querySelector('.card-price')?.textContent?.replace(/[$,]/g, '')),
  );
  expect(prices).toEqual(prices.toSorted((a, b) => b - a));
});

test('reads the search and sort from the URL', async () => {
  renderApp(`${PRISMATIC}?q=exeggcute&sort=number`);

  await waitFor(() => expect(tileNames()).toEqual(['Exeggcute']));
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('exeggcute');
  expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('number');
});

test('searching narrows the cards, and clearing brings them back', async () => {
  renderApp(PRISMATIC);
  const box = await screen.findByRole('searchbox');

  fireEvent.change(box, { target: { value: 'EXEGG' } });
  await waitFor(() => expect(tileNames()).toEqual(['Exeggcute']));

  fireEvent.change(box, { target: { value: 'no such card' } });
  expect(await screen.findByText('No cards match your search.')).toBeTruthy();

  fireEvent.change(box, { target: { value: '' } });
  await waitFor(() => expect(tiles()).toHaveLength(setCards.length));
});

test('sorting by number keeps the search', async () => {
  renderApp(`${PRISMATIC}?q=/131`);
  fireEvent.change(await screen.findByRole('combobox'), { target: { value: 'number' } });

  await waitFor(() => expect(tileNames()[0]).toBe('Exeggcute'));
  expect(screen.getByRole<HTMLInputElement>('searchbox').value).toBe('/131');
});

test('ignores a sort it does not know', async () => {
  renderApp(`${PRISMATIC}?sort=banana`);

  expect((await screen.findByRole<HTMLSelectElement>('combobox')).value).toBe('price');
});

test('shows a dash when a card has no price or change', async () => {
  const card = { ...setCards[0], prices: { Normal: { low: 1 } }, change7d: undefined };
  server.use(http.get('/api/sets/23821/cards', () => HttpResponse.json([card])));
  renderApp(PRISMATIC);

  await waitFor(() => expect(tiles()).toHaveLength(1));
  expect(tiles()[0]?.querySelector('.card-price')?.textContent).toBe('–');
  expect(tiles()[0]?.querySelector('.price-change')?.textContent).toBe('7 days: –');
});

test.each(['/games/89/sets/23821', '/games/3/sets/999', '/games/3/sets/abc'])(
  '%s is not found',
  async (path) => {
    renderApp(path);

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
  },
);

test('offers a retry when the cards fail to load', async () => {
  server.use(http.get('/api/sets/23821/cards', () => new HttpResponse(null, { status: 500 })));
  renderApp(PRISMATIC);

  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy();
});
