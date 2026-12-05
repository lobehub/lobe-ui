import { cleanup, render, screen } from '@testing-library/react';

import Select from '../Select';

const options = [
  { label: 'United States', value: 'us' },
  { label: 'Europe', value: 'eu' },
];

describe('Select label', () => {
  afterEach(cleanup);

  test('names the trigger in every variant', () => {
    const { container } = render(
      <Select
        classNames={{ field: 'my-field', label: 'my-label' }}
        defaultValue="eu"
        label="Region"
        options={options}
        variant="filled"
      />,
    );
    const trigger = screen.getByLabelText('Region');
    expect(trigger.classList).toContain('lobe-select');
    expect(trigger.textContent).toContain('Europe');
    const field = container.firstElementChild as HTMLElement;
    expect(field.classList).toContain('lobe-select__field');
    expect(field.classList).toContain('my-field');
    expect(screen.getByText('Region').classList).toContain('lobe-select__label');
    expect(screen.getByText('Region').classList).toContain('my-label');
  });

  test('without a label the trigger renders on its own', () => {
    const { container } = render(<Select options={options} />);
    expect(container.querySelector('.lobe-select__field')).toBeNull();
    expect((container.firstElementChild as HTMLElement).classList).toContain('lobe-select');
  });
});
