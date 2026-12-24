import { fireEvent, screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { expect, test, vi } from 'vitest';
import type { ChartPoint } from '../lib/chartData';
import { formatDate } from '../lib/dates';
import { STALE_CARD_ID, TODAY, cards } from '../mocks/fixtures';
import { isoDaysBefore } from '../mocks/history';
import { renderApp } from '../test/renderApp';
import { server } from '../test/server';

vi.mock('../components/PriceChart', () => ({
  default: ({ data }: { data: ChartPoint[] }) => (
    <div data-testid="chart">{`${data.length} days, last ${data.at(-1)?.price}`}</div>
  ),
}));

const EXEGGCUTE = '/cards/610356';
const chartText = async () => (await screen.findByTestId('chart')).textContent;
const pressed = () =>
  screen.getAllByRole('button', { pressed: true }).map((button) => button.textContent);

test('opens directly from its URL, on two weeks and the Normal version', async () => {
  renderApp(EXEGGCUTE);

  expect(await screen.findByRole('heading', { name: 'Exeggcute' })).toBeTruthy();
  expect(await chartText()).toBe('15 days, last 0.1');
  expect(pressed()).toEqual(['Normal', 'Two Weeks']);
  expect(screen.queryByText(/Last priced/)).toBeNull();
  const back = screen.getByRole('link', { name: '← All cards in this set' });
  expect(back.getAttribute('href')).toBe('/games/3/sets/23821');
});

test('reads the range and version from the URL', async () => {
  renderApp(`${EXEGGCUTE}?range=3m&version=Reverse+Holofoil`);

  expect(await chartText()).toBe('91 days, last 0.13');
  expect(pressed()).toEqual(['Reverse Holofoil', 'Three Months']);
});

test('ignores a range and version it does not know', async () => {
  renderApp(`${EXEGGCUTE}?range=5y&version=Gold`);

  await chartText();
  expect(pressed()).toEqual(['Normal', 'Two Weeks']);
});

test('switching range keeps the version, and the other way round', async () => {
  renderApp(EXEGGCUTE);
  await chartText();

  fireEvent.click(screen.getByRole('button', { name: 'Reverse Holofoil' }));
  await waitFor(() => expect(pressed()).toEqual(['Reverse Holofoil', 'Two Weeks']));
  fireEvent.click(screen.getByRole('button', { name: 'Three Months' }));

  await waitFor(() => expect(pressed()).toEqual(['Reverse Holofoil', 'Three Months']));
  await waitFor(async () => expect(await chartText()).toBe('91 days, last 0.13'));
});

test('hides the version buttons when there is only one', async () => {
  const single = cards.find((card) => Object.keys(card.prices).length === 1);
  renderApp(`/cards/${single?.productId}`);

  await chartText();
  expect(screen.queryByRole('group', { name: 'Version' })).toBeNull();
});

test('says when the price is old', async () => {
  renderApp(`/cards/${STALE_CARD_ID}`);

  const date = formatDate(isoDaysBefore(TODAY, 10));
  expect(await screen.findByText(`Last priced on ${date}`)).toBeTruthy();
});

test('shows a message when there are no prices in the period', async () => {
  server.use(http.get('/api/cards/:id/history', () => HttpResponse.json([])));
  renderApp(EXEGGCUTE);

  expect(await screen.findByText('No prices for this period.')).toBeTruthy();
});

test('keeps the card on screen when only its history fails', async () => {
  server.use(http.get('/api/cards/:id/history', () => new HttpResponse(null, { status: 500 })));
  renderApp(EXEGGCUTE);

  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Exeggcute' })).toBeTruthy();
});

test.each(['/cards/999', '/cards/abc'])('%s is not found', async (path) => {
  renderApp(path);

  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
});
