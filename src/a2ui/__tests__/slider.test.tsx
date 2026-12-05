import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Slider from '@/Slider/Slider';

afterEach(cleanup);

describe('Slider in A2uiScope', () => {
  test('renders the label, the value with its unit and a slider', () => {
    const { container } = render(
      <A2uiScope>
        <Slider defaultValue={40} label="Opacity" max={100} unit="%" />
      </A2uiScope>,
    );
    expect((container.firstElementChild as HTMLElement).className).toContain('lobe-slider');
    expect(screen.getByText('Opacity')).toBeTruthy();
    expect(container.querySelector('.lobe-slider__value')?.textContent).toBe('40 %');
    expect(screen.getByRole('slider')).toBeTruthy();
  });

  test('the filled range is hidden', () => {
    render(
      <A2uiScope>
        <Slider defaultValue={40} />
      </A2uiScope>,
    );
    const indicator = document.querySelector<HTMLElement>('.lobe-slider__indicator')!;
    expect(getComputedStyle(indicator).display).toBe('none');
  });
});
