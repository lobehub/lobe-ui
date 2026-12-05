import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Surface from '@/dashboard/Surface/Surface';

const cardClasses = (stylex.props(a2uiStyles.card).className ?? '').split(' ');

afterEach(cleanup);

describe('Surface in A2uiScope', () => {
  test('renders the a2ui card with a titled header and a padded body', () => {
    const { container } = render(
      <A2uiScope>
        <Surface title="This week">body</Surface>
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    for (const name of cardClasses) expect(root.classList).toContain(name);
    for (const name of (stylex.props(a2uiStyles.title).className ?? '').split(' ')) {
      expect(screen.getByText('This week').classList).toContain(name);
    }
    expect(container.querySelector('.lobe-dashboard-surface__body')?.textContent).toBe('body');
  });

  test('outside the scope the card is the dashboard surface', () => {
    const { container } = render(<Surface title="This week">body</Surface>);
    const root = container.firstElementChild as HTMLElement;
    expect(cardClasses.every((name) => root.classList.contains(name))).toBe(false);
  });
});
