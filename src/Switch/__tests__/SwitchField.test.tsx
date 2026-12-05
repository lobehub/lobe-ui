import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import Switch from '../Switch';

afterEach(cleanup);

describe('Switch label and description', () => {
  test('render in a row whose label toggles the switch', () => {
    const onChange = vi.fn();
    const { container } = render(
      <Switch description="Skip the queue" label="Auto-approve" onChange={onChange} />,
    );
    expect((container.firstElementChild as HTMLElement).className).toContain('lobe-switch__field');
    expect(screen.getByText('Skip the queue').className).toContain('lobe-switch__description');
    fireEvent.click(screen.getByText('Auto-approve'));
    expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  });

  test('without them only the switch renders', () => {
    const { container } = render(<Switch />);
    expect((container.firstElementChild as HTMLElement).getAttribute('role')).toBe('switch');
  });
});

describe('Switch stretchOnPress', () => {
  test('false keeps the thumb width while pressed', async () => {
    render(<Switch defaultChecked stretchOnPress={false} />);
    const root = screen.getByRole('switch');
    const thumb = root.querySelector('span')!;
    fireEvent.pointerDown(root);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(thumb.style.width).toBe('');
    expect(thumb.style.getPropertyValue('--switch-x')).toBe('14px');
  });
});
