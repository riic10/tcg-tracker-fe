import { fireEvent, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { renderApp } from './test/renderApp';

test('the home page links to the games', () => {
  renderApp('/');

  expect(screen.getByRole('heading', { name: 'Welcome to TCG Tracker' })).toBeTruthy();
  const link = screen.getByRole('link', { name: 'View Price History!' });
  expect(link.getAttribute('href')).toBe('/games');
});

test('an unknown URL shows the not found page, and the logo leads home and to the top', () => {
  renderApp('/no-such-page');
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  expect(window.scrollTo).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('link', { name: /TCG Tracker/ }));

  expect(screen.getByRole('heading', { name: 'Welcome to TCG Tracker' })).toBeTruthy();
  expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});
