import { HttpResponse, http } from 'msw';
import { TODAY, cards, games, sets } from './fixtures';
import { isoDaysBefore, mockHistory } from './history';

const RANGE_DAYS = new Map([
  ['2w', 14],
  ['3m', 90],
  ['1y', 365],
  ['all', Infinity],
]);

const fail = (status: number, error: string) => HttpResponse.json({ error }, { status });

export const handlers = [
  http.get('/api/games', () => HttpResponse.json(games)),

  http.get('/api/games/:categoryId/sets', ({ params }) => {
    const found = sets.filter((set) => String(set.categoryId) === params.categoryId);
    return found.length > 0 ? HttpResponse.json(found) : fail(404, 'Game not found');
  }),

  http.get('/api/sets/:groupId/cards', ({ params }) => {
    const found = cards.filter((card) => String(card.groupId) === params.groupId);
    return found.length > 0 ? HttpResponse.json(found) : fail(404, 'Set not found');
  }),

  http.get('/api/cards/:productId', ({ params }) => {
    const card = findCard(params.productId);
    return card ? HttpResponse.json(card) : fail(404, 'Card not found');
  }),

  http.get('/api/cards/:productId/history', ({ params, request }) => {
    const days = RANGE_DAYS.get(new URL(request.url).searchParams.get('range') ?? '');
    if (days === undefined) return fail(400, 'range must be 2w, 3m, 1y or all');

    const card = findCard(params.productId);
    if (!card) return fail(404, 'Card not found');

    const released = sets.find((set) => set.groupId === card.groupId)?.releaseDate ?? TODAY;
    const start = days === Infinity ? released : isoDaysBefore(TODAY, days);
    return HttpResponse.json(mockHistory(card, start > released ? start : released));
  }),
];

function findCard(productId: unknown) {
  return cards.find((card) => String(card.productId) === productId);
}
