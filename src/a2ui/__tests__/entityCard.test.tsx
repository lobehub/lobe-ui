import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import EntityCard from '@/EntityCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

const sharedBorderBox = classesOf(stylex.create({ root: { boxSizing: 'border-box' } }).root);

afterEach(cleanup);

const props = {
  badge: { color: 'success' as const, label: 'In stock' },
  description: 'A light pack.',
  meta: '$89',
  rating: 4.6,
  ratingCount: 312,
  subtitle: 'Backpacks',
  title: 'Trailhead Daypack 22L',
};

describe('EntityCard in A2uiScope', () => {
  test('a toned badge pill, text stars and at most three pill actions', () => {
    const onAction = vi.fn();
    const { container } = render(
      <A2uiScope>
        <EntityCard
          {...props}
          actions={[
            { label: 'One', variant: 'solid' },
            { label: 'Two' },
            { label: 'Three' },
            { label: 'Four' },
          ]}
          onAction={onAction}
        />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-entity-card'), a2uiStyles.base);
    const badge = screen.getByText('In stock');
    expect(badge.tagName).toBe('SPAN');
    expect(badge.dataset.tone).toBe('success');
    expect(container.querySelector('.lobe-tag')).toBeNull();
    expect(container.querySelectorAll('.lobe-entity-card__stars svg[data-filled]')).toHaveLength(5);
    const buttons = container.querySelectorAll('button.lobe-entity-card__action');
    expect(buttons).toHaveLength(3);
    fireEvent.click(buttons[1]);
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ label: 'Two' }), 1);
  });

  test('outside the scope the card keeps lobe-ui Tag and Button', () => {
    const { container } = render(<EntityCard {...props} />);
    for (const name of classesOf(a2uiStyles.base).filter((n) => !sharedBorderBox.includes(n)))
      expect(container.querySelector('.lobe-entity-card')!.classList).not.toContain(name);
    expect(container.querySelector('.lobe-tag')).not.toBeNull();
  });
});
