import { cleanup, render, screen } from '@testing-library/react';

import RadioGroup from '../RadioGroup';

afterEach(cleanup);

describe('RadioGroup', () => {
  test('a label names the group and sits above the options', () => {
    const { container } = render(<RadioGroup label="Plan" options={['free', 'team']} />);
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group.className).toContain('lobe-radio-group__options');
    expect(container.firstElementChild!.className).toContain('lobe-radio-group');
    expect(container.querySelector('.lobe-radio-group__label')?.textContent).toBe('Plan');
  });

  test('an option description renders under its label', () => {
    render(
      <RadioGroup options={[{ description: 'Up to 30 seats', label: 'Team', value: 'team' }]} />,
    );
    const description = screen.getByText('Up to 30 seats');
    expect(description.className).toContain('lobe-radio-group__description');
    expect(description.closest('label')?.textContent).toBe('TeamUp to 30 seats');
  });

  test('optionVariant marks every item', () => {
    const { container } = render(<RadioGroup optionVariant="pills" options={['a', 'b']} />);
    const items = container.querySelectorAll<HTMLElement>('.lobe-radio-group__item');
    expect([...items].map((item) => item.dataset.optionVariant)).toEqual(['pills', 'pills']);
  });
});
