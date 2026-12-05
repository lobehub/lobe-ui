import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles } from '@/a2ui/internal/styles';
import Descriptions from '@/Descriptions';
import { styles as baseStyles } from '@/Descriptions/style';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

afterEach(cleanup);

describe('Descriptions in A2uiScope', () => {
  test('renders a titled key-value card with hints, formatted numbers and no colons', () => {
    const { container } = render(
      <A2uiScope>
        <Descriptions
          title="Order #A-20481"
          items={[
            { children: 'Oct 14, 2026', hint: '9:42 AM PT', label: 'Placed' },
            { children: 1284, label: 'Items' },
          ]}
        />
      </A2uiScope>,
    );

    const root = container.firstElementChild!;
    for (const name of classesOf(a2uiStyles.card)) expect(root.classList).toContain(name);
    for (const name of classesOf(a2uiStyles.title))
      expect(screen.getByText('Order #A-20481').classList).toContain(name);
    expect(container.querySelectorAll('.lobe-descriptions__item')).toHaveLength(2);
    expect(screen.getByText('9:42 AM PT')).toBeTruthy();
    expect(screen.getByText('1,284')).toBeTruthy();
    expect(screen.getByText('Placed').textContent).toBe('Placed');
  });

  test('drops the default grid tracks and label placement', () => {
    const { container } = render(
      <A2uiScope>
        <Descriptions column={2} items={[{ children: 'a', label: 'A' }]} />
      </A2uiScope>,
    );

    const dynamic = classesOf(baseStyles.columns('x'));
    expect(dynamic.length).toBeGreaterThan(0);
    for (const name of dynamic)
      expect(container.querySelector('dl')!.classList).not.toContain(name);
    for (const name of classesOf(baseStyles.placement('1')))
      expect(container.querySelector('dt')!.classList).not.toContain(name);
  });

  test('a caller colon or valueRender still wins', () => {
    render(
      <A2uiScope>
        <Descriptions colon items={[{ children: 7, label: 'Seven' }]} valueRender={() => 'x'} />
      </A2uiScope>,
    );

    expect(screen.getByText('Seven:')).toBeTruthy();
    expect(screen.getByText('x')).toBeTruthy();
  });
});
