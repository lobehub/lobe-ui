import { cleanup, render, screen } from '@testing-library/react';

import Popover from '../Popover';

afterEach(cleanup);

const popupOf = async (text: string) =>
  (await screen.findByText(text)).closest('.lobe-popover-viewport')!.parentElement as HTMLElement;

describe('Popover inheritFontSize', () => {
  test("passes the trigger's font size to the portalled panel", async () => {
    render(
      <Popover inheritFontSize open content="Sized">
        <button style={{ fontSize: 17 }} type="button">
          Trigger
        </button>
      </Popover>,
    );
    const popup = await popupOf('Sized');
    expect(popup.style.getPropertyValue('--lobe-popover-font-size')).toBe('17px');
    expect(popup.style.getPropertyValue('--lobe-popover-trigger-width')).toMatch(/px$/);
    expect(getComputedStyle(popup).fontSize).toBe('var(--lobe-popover-font-size,inherit)');
  });

  test('is off by default', async () => {
    render(
      <Popover open content="Plain">
        <button style={{ fontSize: 17 }} type="button">
          Trigger
        </button>
      </Popover>,
    );
    expect((await popupOf('Plain')).style.getPropertyValue('--lobe-popover-font-size')).toBe('');
  });
});
