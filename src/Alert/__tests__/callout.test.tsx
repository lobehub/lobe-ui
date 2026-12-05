import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import ConfigProvider from '@/ConfigProvider';

import Alert from '../Alert';

afterEach(cleanup);

describe('Alert callout and actionRender', () => {
  test('a callout shows a light bulb in an icon tile', () => {
    render(<Alert description="Pin a chat to keep it on top." title="Tip" variant="callout" />);
    const alert = screen.getByRole('alert');
    expect(alert.dataset.alertVariant).toBe('callout');
    const icon = alert.querySelector('.lobe-alert__icon') as HTMLElement;
    expect(icon.querySelector('.lucide-lightbulb')).not.toBeNull();
    expect(getComputedStyle(icon).height).toBe('32px');
  });

  test('an action config is a small Button unless actionRender draws it', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <ConfigProvider motion={motion}>
        <Alert action={{ label: 'Open', onClick }} title="Tip" />
      </ConfigProvider>,
    );
    const button = screen.getByRole('button', { name: 'Open' });
    expect(button.classList).toContain('lobe-button');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <ConfigProvider motion={motion}>
        <Alert
          action={{ label: 'Open', onClick }}
          actionRender={({ label }) => <a href="#open">{label}</a>}
          title="Tip"
        />
      </ConfigProvider>,
    );
    expect(screen.queryByRole('button', { name: 'Open' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Open' })).toBeTruthy();
  });

  test('actionRender leaves node actions alone', () => {
    const actionRender = vi.fn(() => null);
    render(
      <Alert
        action={<button type="button">Retry</button>}
        actionRender={actionRender}
        title="Failed"
      />,
    );
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy();
    expect(actionRender).not.toHaveBeenCalled();
  });
});
