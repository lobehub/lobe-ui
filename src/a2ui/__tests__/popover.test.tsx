import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Popover, { PopoverGroup } from '@/Popover';

afterEach(cleanup);

const popupOf = async (text: string) =>
  (await screen.findByText(text)).closest('.lobe-popover-viewport')!.parentElement as HTMLElement;

describe('Popover in A2uiScope', () => {
  test('renders the A2UI panel below the trigger with its font size', async () => {
    render(
      <A2uiScope>
        <Popover open content="Anyone who signed in.">
          <button style={{ fontSize: 16 }} type="button">
            What counts?
          </button>
        </Popover>
      </A2uiScope>,
    );
    const popup = await popupOf('Anyone who signed in.');
    expect(popup.style.getPropertyValue('--lobe-popover-font-size')).toBe('16px');
    expect(getComputedStyle(popup).minWidth).toBe('160px');
    expect(getComputedStyle(popup.querySelector('.lobe-popover-viewport')!).display).toBe('flex');
    expect(popup.parentElement!.dataset.placement).toBe('bottom');
  });

  test('stays standalone inside a PopoverGroup; outside the scope it is unchanged', async () => {
    render(
      <>
        <A2uiScope>
          <PopoverGroup>
            <Popover open content="A2UI">
              <button type="button">One</button>
            </Popover>
          </PopoverGroup>
        </A2uiScope>
        <Popover open content="Plain">
          <button type="button">Two</button>
        </Popover>
      </>,
    );
    expect(getComputedStyle(await popupOf('A2UI')).minWidth).toBe('160px');
    const plain = await popupOf('Plain');
    expect(getComputedStyle(plain).minWidth).toBe('120px');
    expect(plain.style.getPropertyValue('--lobe-popover-font-size')).toBe('');
  });
});
