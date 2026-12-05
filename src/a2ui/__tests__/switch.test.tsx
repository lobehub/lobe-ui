import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Switch from '@/Switch';

afterEach(cleanup);

describe('Switch in A2uiScope', () => {
  test('renders a well row whose label toggles the switch', () => {
    const onChange = vi.fn();
    const { container } = render(
      <A2uiScope>
        <Switch
          description="Refunds under $50 skip the review queue."
          label="Auto-approve small refunds"
          onChange={onChange}
        />
      </A2uiScope>,
    );
    const field = container.firstElementChild as HTMLElement;
    expect(field.className).toContain('lobe-switch__field');
    expect(screen.getByText('Refunds under $50 skip the review queue.')).toBeTruthy();
    const control = screen.getByRole('switch', { name: 'Auto-approve small refunds' });
    expect(control.getAttribute('aria-checked')).toBe('false');
    fireEvent.click(screen.getByText('Auto-approve small refunds'));
    expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  });

  test('the thumb does not stretch while pressed', async () => {
    render(
      <A2uiScope>
        <Switch defaultChecked />
      </A2uiScope>,
    );
    const root = screen.getByRole('switch');
    const thumb = root.querySelector('span')!;
    expect(thumb.style.width).toBe('');
    fireEvent.pointerDown(root);
    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(thumb.style.width).toBe('');
    expect(thumb.style.getPropertyValue('--switch-x')).toBe('14px');
  });
});
