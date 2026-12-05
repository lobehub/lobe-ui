import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import FollowUp from '@/FollowUp';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('FollowUp in A2uiScope', () => {
  test('takes the playground typography and sends the message', () => {
    const onFollowUp = vi.fn();
    const { container } = render(
      <A2uiScope>
        <FollowUp items={['Export as CSV']} title="Try next" onFollowUp={onFollowUp} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-follow-up'), a2uiStyles.base);
    fireEvent.click(screen.getByText('Export as CSV'));
    expect(onFollowUp).toHaveBeenCalledWith('Export as CSV', expect.anything(), 0);
  });
});
