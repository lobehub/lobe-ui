import { cleanup, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { A2uiScope } from '@/a2ui';
import { AvatarGroup } from '@/Avatar';
import ConfigProvider from '@/ConfigProvider';

const people = ['Maya Okafor', 'Leo Brandt', 'Priya Raman', 'Ines Duval'];

afterEach(cleanup);

describe('AvatarGroup in A2uiScope', () => {
  test('renders tinted initials in 32px circles, a +N count and the label', () => {
    const { container } = render(
      <ConfigProvider motion={motion}>
        <A2uiScope>
          <AvatarGroup
            items={people.map((name) => ({ key: name, title: name }))}
            label="4 reviewers"
            max={2}
          />
        </A2uiScope>
      </ConfigProvider>,
    );

    expect(screen.getByText('MO')).toBeTruthy();
    expect(screen.getByText('LB')).toBeTruthy();
    expect(screen.queryByText('PR')).toBeNull();
    expect(screen.getByText('+2')).toBeTruthy();
    expect(screen.getByText('4 reviewers')).toBeTruthy();
    const avatars = container.querySelectorAll<HTMLElement>('.lobe-avatar-group__avatar');
    expect(avatars[0].dataset.shape).toBe('circle');
    expect(avatars[0].style.width).toBe('32px');
    expect(avatars[0].style.backgroundColor).toMatch(/^var\(--lobe-\w+-3\)$/);
    expect(avatars[1].style.marginInlineStart).toBe('-6px');
  });
});
