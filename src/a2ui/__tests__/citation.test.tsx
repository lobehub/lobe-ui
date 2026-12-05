import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Citation from '@/Citation';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('Citation in A2uiScope', () => {
  test('takes the playground typography and still opens on click', () => {
    const { container } = render(
      <A2uiScope>
        <Citation label="iea.org" title="Renewables" url="https://www.iea.org/reports/x" />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-citation'), a2uiStyles.base);
    fireEvent.click(screen.getByRole('button', { name: 'Source iea.org' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('Open source')).toBeTruthy();
  });
});
