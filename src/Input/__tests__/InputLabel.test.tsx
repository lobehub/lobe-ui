import { cleanup, render, screen } from '@testing-library/react';

import Input from '../Input';
import TextArea from '../TextArea';

describe('Input / TextArea label', () => {
  afterEach(cleanup);

  test('a label sits above the control and names it', () => {
    const { container } = render(<Input label="Work email" variant="outlined" />);
    const input = screen.getByLabelText('Work email');
    expect(input.tagName).toBe('INPUT');
    const field = container.querySelector('.lobe-input__field')!;
    expect(field.firstElementChild?.className).toContain('lobe-input__label');
    expect(field.contains(input)).toBe(true);
  });

  test('keeps a caller id on the control', () => {
    render(<TextArea id="fb" label="Feedback" />);
    expect(screen.getByLabelText('Feedback').id).toBe('fb');
  });

  test('without a label there is no field wrapper', () => {
    const { container } = render(<Input />);
    expect(container.querySelector('.lobe-input__field')).toBeNull();
    expect(container.firstElementChild?.className).toContain('lobe-input');
  });
});
