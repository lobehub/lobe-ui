import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import ButtonGroup from '@/ButtonGroup';

afterEach(cleanup);

const options = [{ label: 'Monthly', value: 'monthly' }, 'yearly'];

describe('ButtonGroup in A2uiScope', () => {
  test('arrow keys move the pick', () => {
    const onChange = vi.fn();
    render(
      <A2uiScope>
        <ButtonGroup defaultValue="monthly" label="Period" options={options} onChange={onChange} />
      </A2uiScope>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Period' })).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith('yearly');
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith('monthly');
  });
});
