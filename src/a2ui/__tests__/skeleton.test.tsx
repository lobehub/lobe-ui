import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Skeleton from '@/Skeleton';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

afterEach(cleanup);

describe('Skeleton in A2uiScope', () => {
  test('text lines pulse in the playground fill, the last at 60%', () => {
    const { container } = render(
      <>
        <Skeleton lines={4} type="text" />
        <A2uiScope>
          <Skeleton lines={4} type="text" />
        </A2uiScope>
      </>,
    );
    const [plain, skinned] = [...container.children] as HTMLElement[];
    const lines = [...skinned.querySelectorAll<HTMLElement>('.lobe-skeleton__line')];
    expect(lines).toHaveLength(4);
    expect(lines.at(-1)!.style.width).toBe('60%');
    expect(lines[0].className).not.toBe(plain.querySelector('.lobe-skeleton__line')!.className);
  });

  test('card and chart sit in the playground card', () => {
    const { container } = render(
      <A2uiScope>
        <Skeleton type="card" />
        <Skeleton type="chart" />
      </A2uiScope>,
    );
    const [card, chart] = [...container.children] as HTMLElement[];
    for (const name of classesOf(a2uiStyles.card)) {
      expect(card.classList).toContain(name);
      expect(chart.classList).toContain(name);
    }
    expect(card.querySelectorAll('.lobe-skeleton__avatar')).toHaveLength(1);
    expect(chart.querySelectorAll('.lobe-skeleton__bar')).toHaveLength(7);
  });

  test('a plain block keeps its own look', () => {
    const { container } = render(
      <>
        <Skeleton height={16} />
        <A2uiScope>
          <Skeleton height={16} />
        </A2uiScope>
      </>,
    );
    const [plain, skinned] = [...container.children] as HTMLElement[];
    expect(skinned.className).toBe(plain.className);
  });
});
