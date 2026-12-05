import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import ComparisonTable from '@/ComparisonTable';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as any;
}

afterEach(cleanup);

describe('ComparisonTable in A2uiScope', () => {
  test('takes the playground card with a round accent badge', () => {
    const { container } = render(
      <A2uiScope>
        <ComparisonTable
          highlight={0}
          options={['Pro', 'Team']}
          rows={[{ feature: 'SSO', values: [true, false] }]}
          title="Plans"
        />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-comparison-table'), a2uiStyles.card);
    expectStyled(container.querySelector('.lobe-comparison-table__title'), a2uiStyles.title);
    const badge = screen.getByText('Recommended').closest('.lobe-tag') as HTMLElement;
    expect(badge.dataset.shape).toBe('round');
    expectStyled(badge, a2uiToneSoft.accent);
  });
});
