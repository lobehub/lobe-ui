import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Section from '@/dashboard/Section/Section';

afterEach(cleanup);

describe('Section in A2uiScope', () => {
  test('puts the eyebrow after the title with the a2ui label look', () => {
    const { container } = render(
      <A2uiScope>
        <Section desc="Activity" eyebrow="Overview" title="This week">
          child
        </Section>
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('SECTION');
    for (const name of (stylex.props(a2uiStyles.base).className ?? '').split(' ')) {
      expect(root.classList).toContain(name);
    }
    expect(root.style.getPropertyValue('--lobe-flex-gap')).toBe('12px');
    const eyebrow = screen.getByText('This week').nextElementSibling!;
    expect(eyebrow.textContent).toBe('Overview');
    for (const name of (stylex.props(a2uiStyles.label).className ?? '').split(' ')) {
      expect(eyebrow.classList).toContain(name);
    }
    expect(screen.getByText('Activity')).toBeTruthy();
  });
});
