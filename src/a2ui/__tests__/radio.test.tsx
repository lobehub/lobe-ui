import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Radio from '@/Radio/Radio';
import RadioGroup from '@/Radio/RadioGroup';

afterEach(cleanup);

describe('RadioGroup in A2uiScope', () => {
  test('renders the label, options with descriptions, and picks a value', () => {
    const onChange = vi.fn();
    const { container } = render(
      <A2uiScope>
        <RadioGroup
          defaultValue="team"
          label="Plan"
          optionVariant="cards"
          options={[
            { label: 'Free', value: 'free' },
            { description: 'Up to 30 seats', label: 'Team', value: 'team' },
          ]}
          onChange={onChange}
        />
      </A2uiScope>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toBeTruthy();
    expect(screen.getByText('Up to 30 seats')).toBeTruthy();
    const items = container.querySelectorAll<HTMLElement>('.lobe-radio-group__item');
    expect(items).toHaveLength(2);
    expect(items[0].dataset.optionVariant).toBe('cards');
    fireEvent.click(screen.getByText('Free'));
    expect(onChange).toHaveBeenCalledWith('free', expect.anything());
  });

  test('a checked radio is a ring without the inner dot', () => {
    render(
      <A2uiScope>
        <RadioGroup defaultValue="a" options={['a']} />
      </A2uiScope>,
    );
    const indicator = document.querySelector<HTMLElement>('.lobe-radio__indicator');
    expect(indicator === null || getComputedStyle(indicator).display === 'none').toBe(true);
  });

  test('a standalone Radio renders its label', () => {
    render(
      <A2uiScope>
        <BaseRadioGroup>
          <Radio value="a">Alpha</Radio>
        </BaseRadioGroup>
      </A2uiScope>,
    );
    expect(screen.getByText('Alpha').closest('label')?.className).toContain('lobe-radio');
  });
});
