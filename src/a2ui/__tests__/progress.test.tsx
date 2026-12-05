import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { a2uiStyles } from '@/a2ui/internal/styles';
import Progress from '@/Progress';
import type { SkinStyle } from '@/styles/skin';

import { A2uiScope } from '../index';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

afterEach(cleanup);

describe('Progress in A2uiScope', () => {
  test('line renders label, rounded percent, bar width and caption', () => {
    const { container } = render(
      <A2uiScope>
        <Progress caption="72 GB of 100 GB" label="Storage used" percent={72.4} />
      </A2uiScope>,
    );

    expect(screen.getByRole('progressbar').dataset.variant).toBe('line');
    expect(screen.getByText('Storage used')).toBeTruthy();
    expect(screen.getByText('72%')).toBeTruthy();
    expect(screen.getByText('72 GB of 100 GB')).toBeTruthy();
    expect(container.querySelector<HTMLElement>('.lobe-progress__bar')?.style.width).toBe('72.4%');
  });

  test('success keeps the number instead of the check icon', () => {
    const { container } = render(
      <A2uiScope>
        <Progress percent={100} status="success" />
      </A2uiScope>,
    );

    expect(screen.getByText('100%')).toBeTruthy();
    expect(container.querySelector('svg')).toBeNull();
  });

  test('circle renders a ring card with label and the default caption', () => {
    const { container } = render(
      <A2uiScope>
        <Progress label="Sprint 42" percent={68} status="success" type="circle" />
      </A2uiScope>,
    );

    const root = screen.getByRole('progressbar');
    for (const name of classesOf(a2uiStyles.card)) expect(root.classList).toContain(name);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('76');
    expect(container.querySelector('circle')?.getAttribute('stroke-width')).toBe('7');
    expect(container.querySelector('circle')?.getAttribute('r')).toBe('34.5');
    expect(screen.getByText('68%')).toBeTruthy();
    expect(screen.getByText('Sprint 42')).toBeTruthy();
    expect(screen.getByText('68 of 100')).toBeTruthy();
  });

  test('a caller caption replaces the default one', () => {
    render(
      <A2uiScope>
        <Progress caption="Custom" percent={20} type="circle" />
      </A2uiScope>,
    );

    expect(screen.getByText('Custom')).toBeTruthy();
    expect(screen.queryByText('20 of 100')).toBeNull();
  });
});
