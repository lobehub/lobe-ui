import { cleanup, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { MotionProvider } from '@/MotionProvider';

import DatePicker from '../DatePicker';

afterEach(cleanup);

describe('DatePicker label', () => {
  test('names the input and wraps the box and label in a field', () => {
    const { container } = render(
      <MotionProvider motion={motion}>
        <DatePicker defaultValue={new Date(2026, 10, 12)} label="Launch date" variant="filled" />
      </MotionProvider>,
    );
    const input = screen.getByLabelText('Launch date') as HTMLInputElement;
    expect(input.value).toBe('2026-11-12');
    const field = container.firstElementChild as HTMLElement;
    expect(field.classList).toContain('lobe-date-picker__field');
    expect(screen.getByText('Launch date').classList).toContain('lobe-date-picker__label');
  });

  test('keeps a given id on the input', () => {
    render(
      <MotionProvider motion={motion}>
        <DatePicker id="launch" label="Launch date" />
      </MotionProvider>,
    );
    expect(screen.getByLabelText('Launch date').id).toBe('launch');
  });

  test('without a label the picker renders on its own', () => {
    const { container } = render(
      <MotionProvider motion={motion}>
        <DatePicker />
      </MotionProvider>,
    );
    expect(container.querySelector('.lobe-date-picker__field')).toBeNull();
  });
});
