import { cleanup, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import ConfigProvider from '@/ConfigProvider';

import Slider from '../Slider';

afterEach(cleanup);

describe('Slider', () => {
  test('renders a vertical capsule thumb', () => {
    render(
      <ConfigProvider motion={motion}>
        <Slider defaultValue={30} />
      </ConfigProvider>,
    );

    const thumb = screen.getByRole('slider').parentElement;
    expect(thumb).toBeTruthy();
    const style = getComputedStyle(thumb!);

    expect(style.width).toBe('8px');
    expect(style.height).toBe('16px');
    expect(style.borderRadius).toBe('100px');
  });

  test('a label adds a row with the value and its unit', () => {
    const { container } = render(<Slider defaultValue={40} label="Opacity" unit="%" />);
    expect((container.firstElementChild as HTMLElement).className).toContain('lobe-slider');
    expect(screen.getByRole('slider').getAttribute('aria-labelledby')).toBe(
      screen.getByText('Opacity').id,
    );
    expect(container.querySelector('.lobe-slider__value')?.textContent).toBe('40 %');
  });

  test('without a label or unit there is no value row', () => {
    const { container } = render(<Slider defaultValue={40} />);
    expect(container.querySelector('.lobe-slider__header')).toBeNull();
  });
});
