import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Agenda from '@/Agenda';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('Agenda in A2uiScope', () => {
  test('takes the playground card with events in hairline wells', () => {
    const { container } = render(
      <A2uiScope>
        <Agenda
          days={[{ date: '2026-10-15', events: [{ title: 'Review', tone: 'positive' }] }]}
          title="Week"
        />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-agenda'), a2uiStyles.card);
    expectStyled(container.querySelector('.lobe-agenda__title'), a2uiStyles.title);
    expectStyled(container.querySelector('.lobe-agenda__weekday'), a2uiStyles.label);
    expectStyled(container.querySelector('.lobe-agenda__event'), a2uiStyles.well);
  });
});
