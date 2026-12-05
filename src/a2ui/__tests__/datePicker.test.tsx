import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { A2uiScope } from '@/a2ui';
import DatePicker from '@/DatePicker/DatePicker';
import { MotionProvider } from '@/MotionProvider';

afterEach(cleanup);

describe('DatePicker in A2uiScope', () => {
  test('shows the label, a calendar icon and the date as "Thu, Nov 12, 2026", and picks a day', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <MotionProvider motion={motion}>
        <A2uiScope>
          <DatePicker
            defaultValue={new Date(2026, 10, 12)}
            label="Launch date"
            placeholder="Pick a date"
            onChange={onChange}
          />
        </A2uiScope>
      </MotionProvider>,
    );
    const input = screen.getByLabelText('Launch date') as HTMLInputElement;
    expect(input.value).toBe('Thu, Nov 12, 2026');
    expect(
      container.querySelector('.lobe-date-picker__prefix .lucide-calendar-days'),
    ).not.toBeNull();
    expect(container.querySelector('.lobe-date-picker__suffix')).toBeNull();
    expect(container.querySelector('.lobe-picker-clear')).toBeNull();
    await act(async () => {
      fireEvent.mouseDown(input);
      fireEvent.click(input);
    });
    const cell = await screen.findByTitle('2026-11-20');
    await act(async () => {
      fireEvent.click(cell.querySelector('.lobe-picker-cell-inner') ?? cell);
    });
    expect(onChange).toHaveBeenCalledTimes(1);
    const [date] = onChange.mock.calls[0];
    expect(date).toBeInstanceOf(Date);
    expect((date as Date).getDate()).toBe(20);
  });

  test('other pickers keep their default format and icons', () => {
    const { container } = render(
      <MotionProvider motion={motion}>
        <A2uiScope>
          <DatePicker defaultValue={new Date(2026, 10, 12)} picker="month" />
        </A2uiScope>
      </MotionProvider>,
    );
    expect((container.querySelector('input') as HTMLInputElement).value).toBe('2026-11');
    expect(container.querySelector('.lobe-date-picker__prefix')).toBeNull();
  });
});
