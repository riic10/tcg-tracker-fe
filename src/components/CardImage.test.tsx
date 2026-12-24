import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import CardImage from './CardImage';

const image = () => document.querySelector('img');

test('shows a placeholder when there is no image', () => {
  render(<CardImage />);
  expect(screen.getByText('No image')).toBeTruthy();
});

test('shows a placeholder when the image fails, and tries again for a new card', () => {
  const { rerender } = render(<CardImage url="/missing.jpg" />);
  fireEvent.error(image()!);
  expect(image()).toBeNull();
  expect(screen.getByText('No image')).toBeTruthy();

  rerender(<CardImage url="/other.jpg" />);
  expect(image()?.getAttribute('src')).toBe('/other.jpg');
});
