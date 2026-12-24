import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, test, vi } from 'vitest';
import { ApiError } from '../api/client';
import ErrorMessage from './ErrorMessage';

test.each([new ApiError(500, '/games'), new TypeError('Failed to fetch')])(
  'offers a retry after %s',
  (error) => {
    const onRetry = vi.fn();
    render(<ErrorMessage error={error} onRetry={onRetry} />, { wrapper: MemoryRouter });

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledOnce();
  },
);

test('shows the not found page for a 404', () => {
  render(<ErrorMessage error={new ApiError(404, '/cards/1')} onRetry={() => {}} />, {
    wrapper: MemoryRouter,
  });

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
});
