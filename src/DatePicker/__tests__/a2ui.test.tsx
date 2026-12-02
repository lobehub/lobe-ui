import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import dayjs, { type Dayjs } from 'dayjs';
import { motion } from 'motion/react';
import { renderToString } from 'react-dom/server';

import { MotionProvider } from '@/MotionProvider';

import DatePicker from '../DatePicker';
import DayjsDatePicker from '../DayjsDatePicker';

describe('DatePicker variant="a2ui"', () => {
  afterEach(cleanup);

  test('shows the label, the formatted date and picks a day from the calendar', async () => {
    const onChange = vi.fn();
    const { container } = render(
      <DatePicker
        defaultValue={new Date(2026, 10, 12)}
        label="Launch date"
        placeholder="Pick a date"
        variant="a2ui"
        onChange={onChange}
      />,
    );
    expect((container.firstElementChild as HTMLElement).dataset.variant).toBe('a2ui');
    expect(screen.getByText('Launch date')).toBeTruthy();
    const trigger = screen.getByRole('button', { name: 'Launch date' });
    expect(trigger.textContent).toBe('Thu, Nov 12, 2026');
    await act(async () => {
      fireEvent.click(trigger);
    });
    expect(await screen.findByText('November 2026')).toBeTruthy();
    expect(screen.getByLabelText('Thu, Nov 12, 2026').dataset.selected).toBeDefined();
    fireEvent.click(screen.getByLabelText('Next month'));
    expect(screen.getByText('December 2026')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Fri, Dec 4, 2026'));
    expect(onChange).toHaveBeenCalledTimes(1);
    const [date, dateString] = onChange.mock.calls[0];
    expect(date).toBeInstanceOf(Date);
    expect(dateString).toBe('2026-12-04');
  });

  test('shows the placeholder without a value; other pickers keep the default look', () => {
    const { container, rerender } = render(<DatePicker placeholder="Pick a date" variant="a2ui" />);
    expect(screen.getByText('Pick a date')).toBeTruthy();
    rerender(
      <MotionProvider motion={motion}>
        <DatePicker picker="month" variant="a2ui" />
      </MotionProvider>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.variant).toBeUndefined();
  });

  test('passes { type: "date" } info to disabledDate during SSR, closed render and calendar interaction', async () => {
    expect(() =>
      renderToString(
        <DatePicker disabledDate={(_date, info) => info.type !== 'date'} variant="a2ui" />,
      ),
    ).not.toThrow();

    const onChange = vi.fn();
    const disabledDate = vi.fn(
      (date: Date, info: { type: string }) => info.type === 'date' && date.getDate() === 15,
    );
    render(
      <DatePicker
        defaultValue={new Date(2026, 10, 12)}
        disabledDate={disabledDate}
        label="Launch date"
        variant="a2ui"
        onChange={onChange}
      />,
    );

    expect(disabledDate).toHaveBeenCalled();
    for (const [date, info] of disabledDate.mock.calls) {
      expect(date).toBeInstanceOf(Date);
      expect(info).toEqual({ type: 'date' });
    }

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Launch date' }));
    });
    const disabledDay = (await screen.findByLabelText('Sun, Nov 15, 2026')) as HTMLButtonElement;
    const enabledDay = screen.getByLabelText('Mon, Nov 16, 2026') as HTMLButtonElement;
    expect(disabledDay.disabled).toBe(true);
    expect(enabledDay.disabled).toBe(false);

    fireEvent.click(disabledDay);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('passes (Dayjs, { type: "date" }) to disabledDate on DayjsDatePicker variant="a2ui"', async () => {
    const disabledDate = vi.fn(
      (date: Dayjs, info: { type: string }) => info.type === 'date' && date.date() === 15,
    );
    render(
      <DayjsDatePicker
        defaultValue={dayjs('2026-11-12')}
        disabledDate={disabledDate}
        label="Launch date"
        variant="a2ui"
      />,
    );

    expect(disabledDate).toHaveBeenCalled();
    for (const [date, info] of disabledDate.mock.calls) {
      expect(dayjs.isDayjs(date)).toBe(true);
      expect(info).toEqual({ type: 'date' });
    }

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Launch date' }));
    });
    const disabledDay = (await screen.findByLabelText('Sun, Nov 15, 2026')) as HTMLButtonElement;
    expect(disabledDay.disabled).toBe(true);
  });
});
