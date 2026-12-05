import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiFieldStyles } from '@/a2ui/internal/standardField';
import Select from '@/Select';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const options = [
  { label: 'United States', value: 'us' },
  { label: 'Europe', value: 'eu' },
];

afterEach(cleanup);

describe('Select in A2uiScope', () => {
  test('the labelled trigger takes the standard pill field look', () => {
    const { container } = render(
      <A2uiScope>
        <Select defaultValue="eu" label="Region" options={options} />
      </A2uiScope>,
    );
    const trigger = screen.getByLabelText('Region');
    expect(trigger.dataset.variant).toBe('outlined');
    expect(trigger.textContent).toContain('Europe');
    for (const name of classesOf(a2uiFieldStyles.control))
      expect(trigger.classList).toContain(name);
    const label = container.querySelector('.lobe-select__label')!;
    for (const name of classesOf(a2uiFieldStyles.label)) expect(label.classList).toContain(name);
    const icon = container.querySelector('.lobe-select__icon svg')!;
    expect(icon.getAttribute('width')).toBe('12');
  });

  test('outside the scope the pill look is not applied', () => {
    render(<Select defaultValue="eu" label="Region" options={options} />);
    const trigger = screen.getByLabelText('Region');
    expect(
      classesOf(a2uiFieldStyles.control).every((name) => trigger.classList.contains(name)),
    ).toBe(false);
  });
});
