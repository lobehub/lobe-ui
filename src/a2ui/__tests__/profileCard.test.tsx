import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles } from '@/a2ui/internal/styles';
import ProfileCard from '@/ProfileCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('ProfileCard in A2uiScope', () => {
  test('hairline chips instead of lobe-ui tags', () => {
    const { container } = render(
      <A2uiScope>
        <ProfileCard name="Maya Chen" role="Staff Engineer" tags={['Rust', 'TypeScript']} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-profile-card'), a2uiStyles.card);
    const chip = screen.getByText('Rust');
    expect(chip.classList).toContain('lobe-profile-card__tag');
    expectStyled(chip, domainStyles.chip);
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });
});
