import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles } from '@/a2ui/internal/styles';
import EventCard from '@/EventCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('EventCard in A2uiScope', () => {
  test('takes the playground card with hairline chips and the small primary button', () => {
    const onAction = vi.fn();
    const { container } = render(
      <A2uiScope>
        <EventCard date="2026-11-14" tags={['Free', 'Talks']} title="Meetup" onAction={onAction} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-event-card'), a2uiStyles.card);
    const tags = container.querySelectorAll('.lobe-event-card__tag');
    expect(tags).toHaveLength(2);
    expectStyled(tags[0], domainStyles.chip);
    expect(container.querySelector('.lobe-tag')).toBeNull();
    const action = container.querySelector('.lobe-event-card__action') as HTMLElement;
    expect(action.style.height).toBe('32px');
    fireEvent.click(screen.getByText('RSVP'));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  test('outside the scope it is the plain card with Tag chips', () => {
    const { container } = render(<EventCard date="2026-11-14" tags={['Free']} title="Meetup" />);
    const tag = container.querySelector('.lobe-event-card__tag')!;
    expect(tag.classList).toContain('lobe-tag');
  });
});
