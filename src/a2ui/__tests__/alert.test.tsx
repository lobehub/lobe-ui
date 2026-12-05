import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Alert from '@/Alert';

afterEach(cleanup);

describe('Alert in A2uiScope', () => {
  test('renders the playground alert with its icon, title and message', () => {
    render(
      <A2uiScope>
        <Alert
          description="You will hit the limit in 3 days."
          title="Usage at 92%"
          type="success"
        />
      </A2uiScope>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.dataset.alertType).toBe('success');
    expect(getComputedStyle(alert).borderRadius).toBe('12px');
    expect(getComputedStyle(alert).borderStyle).toBe('solid');
    expect(alert.querySelector('.lucide-circle-check')).not.toBeNull();
    expect(alert.querySelector('svg')?.getAttribute('width')).toBe('16');
    expect(getComputedStyle(screen.getByText('Usage at 92%')).fontSize).toBe('13px');
  });

  test('a callout draws an action config as the playground button', () => {
    const onClick = vi.fn();
    render(
      <A2uiScope>
        <Alert action={{ label: 'Learn more', onClick }} title="Tip" variant="callout" />
      </A2uiScope>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.dataset.alertVariant).toBe('callout');
    expect(alert.querySelector('.lucide-lightbulb')).not.toBeNull();
    const button = screen.getByRole('button', { name: 'Learn more' });
    expect(button.classList.contains('lobe-button')).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('a node action renders as is', () => {
    render(
      <A2uiScope>
        <Alert action={<a href="#docs">Docs</a>} title="Tip" variant="callout" />
      </A2uiScope>,
    );
    expect(screen.getByRole('link', { name: 'Docs' })).toBeTruthy();
  });
});
