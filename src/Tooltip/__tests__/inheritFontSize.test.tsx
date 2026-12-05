import { cleanup, render, screen } from '@testing-library/react';

import Tooltip from '../Tooltip';

afterEach(cleanup);

const popupOf = async (text: string) =>
  (await screen.findByText(text)).closest('.lobe-tooltip-viewport')!.parentElement as HTMLElement;

describe('Tooltip inheritFontSize', () => {
  test('passes the font size around the trigger to the portalled popup', async () => {
    render(
      <div style={{ fontSize: 18 }}>
        <Tooltip inheritFontSize open popupContainer={document.body} title="Sized">
          <span style={{ fontSize: 12 }}>Trigger</span>
        </Tooltip>
      </div>,
    );
    const popup = await popupOf('Sized');
    expect(popup.style.getPropertyValue('--lobe-tooltip-font-size')).toBe('18px');
    expect(getComputedStyle(popup).fontSize).toBe('var(--lobe-tooltip-font-size,inherit)');
    expect(screen.getByText('Trigger').hasAttribute('inheritfontsize')).toBe(false);
  });

  test('is off by default', async () => {
    render(
      <div style={{ fontSize: 18 }}>
        <Tooltip open popupContainer={document.body} title="Plain">
          <span>Trigger</span>
        </Tooltip>
      </div>,
    );
    const popup = await popupOf('Plain');
    expect(popup.style.getPropertyValue('--lobe-tooltip-font-size')).toBe('');
  });
});
