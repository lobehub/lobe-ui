import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Carousel from '@/Carousel';

afterEach(cleanup);

describe('Carousel in A2uiScope', () => {
  test('renders a snapping scroll row with glyph arrows that hide at the start', () => {
    const { container } = render(
      <A2uiScope>
        <Carousel aria-label="Highlights">
          <div>One</div>
          <div>Two</div>
          <div>Three</div>
        </Carousel>
      </A2uiScope>,
    );
    const region = screen.getByRole('region', { name: 'Highlights' });
    expect(region.dataset.layout).toBe('scroll');
    expect(container.querySelector('.lobe-carousel__track')!.getAttribute('tabindex')).toBe('0');
    expect(screen.getAllByRole('group')).toHaveLength(3);
    const prev = screen.getByRole('button', { name: 'Previous slide' }) as HTMLButtonElement;
    expect(prev.tagName).toBe('BUTTON');
    expect(prev.textContent).toBe('‹');
    expect(prev.disabled).toBe(true);
    expect(screen.getByRole('button', { name: 'Next slide' }).textContent).toBe('›');
    expect(container.querySelector('.lobe-carousel__dots')).toBeNull();
  });

  test('an explicit layout still wins', () => {
    const { container } = render(
      <A2uiScope>
        <Carousel layout="slide">
          <div>One</div>
          <div>Two</div>
        </Carousel>
      </A2uiScope>,
    );
    expect(container.querySelector('.lobe-carousel__dots')).not.toBeNull();
  });
});
