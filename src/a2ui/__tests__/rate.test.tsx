import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Rate from '@/Rate';

afterEach(cleanup);

describe('Rate in A2uiScope', () => {
  test('renders a read-only label, stars, one-decimal value and review count', () => {
    const { container } = render(
      <A2uiScope>
        <Rate label="Customer rating" reviewCount={1284} value={4.6} />
      </A2uiScope>,
    );

    expect(screen.getByText('Customer rating')).toBeTruthy();
    expect(screen.getByRole('img', { name: '4.6 out of 5' })).toBeTruthy();
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.getByText('4.6')).toBeTruthy();
    expect(screen.getByText('1,284 reviews')).toBeTruthy();
    const widths = [...container.querySelectorAll<HTMLElement>('.lobe-rate__fill')].map(
      (el) => el.style.width,
    );
    expect(widths.slice(0, 4)).toEqual(['100%', '100%', '100%', '100%']);
    expect(Number.parseFloat(widths[4])).toBeCloseTo(60);
    expect(container.querySelectorAll('.lobe-rate__empty svg')).toHaveLength(5);
  });
});
