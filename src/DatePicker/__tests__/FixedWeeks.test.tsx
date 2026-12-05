import { cleanup } from '@testing-library/react';

import DatePicker from '../DatePicker';
import { render } from './render';

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
}

afterEach(cleanup);

const rows = () => document.querySelectorAll('.lobe-picker-date-panel tbody tr').length;

describe('DatePicker fixedWeeks', () => {
  test('renders six week rows by default', () => {
    render(<DatePicker open defaultValue={new Date(2026, 1, 12)} />);
    expect(rows()).toBe(6);
  });

  test.each([
    [1, 4],
    [10, 5],
    [4, 6],
  ])('renders only the weeks of month %i with fixedWeeks={false}', (month, weeks) => {
    render(<DatePicker open defaultValue={new Date(2026, month, 12)} fixedWeeks={false} />);
    expect(rows()).toBe(weeks);
  });
});

describe('DatePicker open state', () => {
  test('marks the box with data-open while the popup is open', () => {
    const { container, rerender } = render(<DatePicker open />);
    const box = container.querySelector('.lobe-date-picker')!;
    expect(box.hasAttribute('data-open')).toBe(true);
    rerender(<DatePicker open={false} />);
    expect(box.hasAttribute('data-open')).toBe(false);
  });
});
