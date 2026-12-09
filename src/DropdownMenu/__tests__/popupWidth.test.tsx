import { act, cleanup, render } from '@testing-library/react';
import { motion } from 'motion/react';

import ConfigProvider from '@/ConfigProvider';
import AppElementContext from '@/ConfigProvider/AppElementContext';
import { closeContextMenu, ContextMenuHost, showContextMenu } from '@/ContextMenu';
import Select from '@/Select';

import DropdownMenu from '../DropdownMenu';
import type { DropdownItem } from '../type';

Element.prototype.getAnimations ??= () => [];
Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
  configurable: true,
  get() {
    return this.parentElement;
  },
});

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as any;
}

const items: DropdownItem[] = [{ key: 'proxy', label: 'Network proxy' }];

const flushFrame = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

afterEach(() => {
  act(() => closeContextMenu());
  cleanup();
});

describe('DropdownMenu popup width', () => {
  test('uses 140px minWidth and caps maxWidth to --available-width by default', () => {
    render(
      <DropdownMenu open items={items}>
        <button type="button">trigger</button>
      </DropdownMenu>,
    );

    const popup = document.querySelector<HTMLElement>('.lobe-dropdown-menu');
    expect(popup).not.toBeNull();
    expect(popup!.style.minWidth).toBe('');
    expect(getComputedStyle(popup!).minWidth).toBe('140px');
    expect(getComputedStyle(popup!).maxWidth).toBe('var(--available-width)');
  });

  test('keeps 220px minWidth when virtual scrolling is enabled', async () => {
    render(
      <DropdownMenu open virtual items={items} listItemHeight={32}>
        <button type="button">trigger</button>
      </DropdownMenu>,
    );
    await flushFrame();

    const popup = document.querySelector<HTMLElement>('.lobe-dropdown-menu');
    expect(popup).not.toBeNull();
    expect(popup!.querySelector(':scope > [data-virtual]')).not.toBeNull();
    expect(getComputedStyle(popup!).minWidth).toBe('220px');
  });

  test('applies the same popup width defaults to ContextMenu', () => {
    render(
      <AppElementContext value={document.body as unknown as HTMLDivElement}>
        <ContextMenuHost />
      </AppElementContext>,
    );

    act(() => {
      showContextMenu(items);
    });

    const popup = document.querySelector<HTMLElement>('.lobe-context-menu');
    expect(popup).not.toBeNull();
    expect(getComputedStyle(popup!).minWidth).toBe('140px');
    expect(getComputedStyle(popup!).maxWidth).toBe('var(--available-width)');
  });

  test('does not override Select popup minWidth with DropdownMenu defaults', async () => {
    render(
      <ConfigProvider motion={motion}>
        <Select open virtual options={[{ label: 'Lobe AI', value: 'lobe-ai' }]} />
      </ConfigProvider>,
    );
    await flushFrame();

    const popup = document.querySelector<HTMLElement>('.lobe-select__popup');
    expect(popup).not.toBeNull();
    expect(getComputedStyle(popup!).minWidth).toBe('var(--anchor-width)');
  });
});
