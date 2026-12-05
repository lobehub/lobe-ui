import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Tooltip, { TooltipGroup } from '@/Tooltip';

afterEach(cleanup);

const popupOf = async (text: string) =>
  (await screen.findByText(text)).closest('.lobe-tooltip-viewport')!.parentElement as HTMLElement;

describe('Tooltip in A2uiScope', () => {
  test('renders the inverted panel sized from the text around the trigger', async () => {
    render(
      <A2uiScope>
        <div style={{ fontSize: 16 }}>
          <Tooltip open popupContainer={document.body} title="Available in December.">
            <span style={{ fontSize: 12 }}>Beta</span>
          </Tooltip>
        </div>
      </A2uiScope>,
    );

    const popup = await popupOf('Available in December.');
    expect(getComputedStyle(popup).backgroundColor).toBe('var(--lobe-color-text)');
    expect(getComputedStyle(popup).color).toBe('var(--lobe-color-bg-layout)');
    expect(popup.style.getPropertyValue('--lobe-tooltip-font-size')).toBe('16px');
    expect(getComputedStyle(popup.firstElementChild!).maxWidth).toBe('240px');
  });

  test('stays standalone inside a TooltipGroup', async () => {
    render(
      <A2uiScope>
        <TooltipGroup>
          <Tooltip open popupContainer={document.body} title="Hint">
            <button type="button">Trigger</button>
          </Tooltip>
        </TooltipGroup>
      </A2uiScope>,
    );
    expect(getComputedStyle(await popupOf('Hint')).backgroundColor).toBe('var(--lobe-color-text)');
  });

  test('outside the scope the tooltip keeps its look', async () => {
    render(
      <Tooltip open popupContainer={document.body} title="Plain">
        <button type="button">Trigger</button>
      </Tooltip>,
    );
    const popup = await popupOf('Plain');
    expect(getComputedStyle(popup).backgroundColor).toBe('var(--lobe-color-bg-elevated)');
    expect(popup.style.getPropertyValue('--lobe-tooltip-font-size')).toBe('');
  });
});
