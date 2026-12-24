import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { parse, useWatchlist } from './watchlist';

afterEach(() => vi.restoreAllMocks());

test.each(['', 'not json', '{"a":1}', 'null', '["1", null, -2, 1.5]'])(
  'treats damaged data %j as an empty list',
  (saved) => expect(parse(saved)).toEqual([]),
);

test('keeps the good IDs and drops repeats', () => {
  expect(parse('[3, "x", 1, 3]')).toEqual([3, 1]);
});

test('adds newest first, removes, and saves', () => {
  const { result } = renderHook(useWatchlist);

  act(() => result.current.toggle(1));
  act(() => result.current.toggle(2));
  act(() => result.current.toggle(3));
  expect(result.current.ids).toEqual([3, 2, 1]);

  act(() => result.current.toggle(2));
  act(() => result.current.remove([3, 99]));
  expect(result.current.ids).toEqual([1]);
  expect(localStorage.getItem('watchlist')).toBe('[1]');
});

test('picks up changes made in another tab', () => {
  const { result } = renderHook(useWatchlist);

  act(() => {
    localStorage.setItem('watchlist', '[7]');
    window.dispatchEvent(new StorageEvent('storage', { key: 'watchlist' }));
  });

  expect(result.current.ids).toEqual([7]);
});

test('still works for this visit when storage is blocked', () => {
  const blocked = () => {
    throw new DOMException('blocked', 'SecurityError');
  };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  const { result } = renderHook(useWatchlist);
  expect(result.current.ids).toEqual([]);

  act(() => result.current.toggle(5));

  expect(result.current.ids).toEqual([5]);
});
