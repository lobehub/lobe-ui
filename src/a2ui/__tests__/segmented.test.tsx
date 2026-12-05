import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Segmented from '@/Segmented';

afterEach(cleanup);

describe('Segmented in A2uiScope', () => {
  test('renders a labelled group and switches the pressed segment', async () => {
    const onChange = vi.fn();
    render(
      <A2uiScope>
        <Segmented
          defaultValue="Week"
          label="Range"
          options={['Day', 'Week', 'Month']}
          onChange={onChange}
        />
      </A2uiScope>,
    );
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByRole('group', { name: 'Range' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Week' }).hasAttribute('data-pressed')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Month' }));
    expect(onChange).toHaveBeenCalledWith('Month');
    expect(screen.getByRole('button', { name: 'Month' }).hasAttribute('data-pressed')).toBe(true);
    const indicator = document.querySelector<HTMLElement>('.lobe-segmented__indicator')!;
    expect(getComputedStyle(indicator).display).toBe('none');
  });
});
