import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Segmented from '../Segmented';

const OriginalResizeObserver = globalThis.ResizeObserver;

const flushMicrotasks = () =>
  act(async () => {
    await Promise.resolve();
  });

describe('Segmented indicator measurement batching', () => {
  afterEach(() => {
    cleanup();
    globalThis.ResizeObserver = OriginalResizeObserver;
    vi.restoreAllMocks();
  });

  it('shares one ResizeObserver across instances and batches layout reads before CSS variable writes', async () => {
    let observerCount = 0;
    const observed = new Set<Element>();
    const unobserved = new Set<Element>();

    class SpyResizeObserver {
      constructor() {
        observerCount += 1;
      }
      disconnect() {}
      observe(target: Element) {
        observed.add(target);
      }
      unobserve(target: Element) {
        unobserved.add(target);
      }
    }
    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;

    const events: string[] = [];
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(() => {
      events.push('read');
      return 12;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(48);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(120);

    const origSetProperty = CSSStyleDeclaration.prototype.setProperty;
    const setPropertySpy = vi
      .spyOn(CSSStyleDeclaration.prototype, 'setProperty')
      .mockImplementation(function (this: CSSStyleDeclaration, prop: string, value: string | null) {
        if (prop === '--active-item-left') events.push('write');
        return origSetProperty.call(this, prop, value);
      });

    const { container, rerender, unmount } = render(
      <>
        <Segmented defaultValue="a" options={['a', 'b']} />
        <Segmented defaultValue="a" options={['a', 'b']} />
        <Segmented defaultValue="a" options={['a', 'b']} />
      </>,
    );

    await flushMicrotasks();

    expect(observerCount).toBe(1);
    expect(observed.size).toBe(3);
    expect(events).toEqual(['read', 'read', 'read', 'write', 'write', 'write']);

    const groups = Array.from(container.querySelectorAll<HTMLElement>('[role="group"]'));
    for (const group of groups) {
      expect(group.style.getPropertyValue('--active-item-left')).toBe('12px');
      expect(group.style.getPropertyValue('--active-item-width')).toBe('48px');
      expect(group.style.getPropertyValue('--active-item-right')).toBe('60px');
    }

    // Re-rendering with equivalent inline options skips redundant CSS variable writes.
    setPropertySpy.mockClear();
    rerender(
      <>
        <Segmented defaultValue="a" options={['a', 'b']} />
        <Segmented defaultValue="a" options={['a', 'b']} />
        <Segmented defaultValue="a" options={['a', 'b']} />
      </>,
    );
    await flushMicrotasks();
    expect(setPropertySpy).not.toHaveBeenCalled();

    unmount();
    expect(unobserved.size).toBe(3);
  });

  it('remeasures when a non-primitive ReactNode option label changes size', async () => {
    let activeWidth = 48;
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(4);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => activeWidth);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);

    const { container, rerender } = render(
      <Segmented
        block
        defaultValue="a"
        options={[
          { label: <span>Short</span>, value: 'a' },
          { label: <span>Other</span>, value: 'b' },
        ]}
      />,
    );
    await flushMicrotasks();

    const group = container.querySelector<HTMLElement>('[role="group"]')!;
    expect(group.style.getPropertyValue('--active-item-width')).toBe('48px');

    activeWidth = 96;
    rerender(
      <Segmented
        block
        defaultValue="a"
        options={[
          { label: <span>Much Longer Label</span>, value: 'a' },
          { label: <span>Other</span>, value: 'b' },
        ]}
      />,
    );
    await flushMicrotasks();

    expect(group.style.getPropertyValue('--active-item-width')).toBe('96px');
  });

  it('remeasures when a primitive option className changes size', async () => {
    let activeWidth = 52;
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(4);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => activeWidth);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);

    const { container, rerender } = render(
      <Segmented
        block
        defaultValue="a"
        options={[
          { className: 'compact', label: 'A', value: 'a' },
          { label: 'B', value: 'b' },
        ]}
      />,
    );
    await flushMicrotasks();

    const group = container.querySelector<HTMLElement>('[role="group"]')!;
    expect(group.style.getPropertyValue('--active-item-width')).toBe('52px');

    activeWidth = 84;
    rerender(
      <Segmented
        block
        defaultValue="a"
        options={[
          { className: 'wide', label: 'A', value: 'a' },
          { label: 'B', value: 'b' },
        ]}
      />,
    );
    await flushMicrotasks();

    expect(group.style.getPropertyValue('--active-item-width')).toBe('84px');
  });

  it('remeasures when shared styles.item or classNames.item changes', async () => {
    let activeWidth = 44;
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockReturnValue(4);
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(2);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => activeWidth);
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(24);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200);

    const { container, rerender } = render(
      <Segmented defaultValue="a" options={['a', 'b']} styles={{ item: { paddingInline: 8 } }} />,
    );
    await flushMicrotasks();

    const group = container.querySelector<HTMLElement>('[role="group"]')!;
    expect(group.style.getPropertyValue('--active-item-width')).toBe('44px');

    activeWidth = 72;
    rerender(
      <Segmented defaultValue="a" options={['a', 'b']} styles={{ item: { paddingInline: 20 } }} />,
    );
    await flushMicrotasks();

    expect(group.style.getPropertyValue('--active-item-width')).toBe('72px');
  });

  it('skips ResizeObserver and indicator CSS variables for variant="a2ui"', async () => {
    let observerCount = 0;
    class SpyResizeObserver {
      constructor() {
        observerCount += 1;
      }
      disconnect() {}
      observe() {}
      unobserve() {}
    }
    globalThis.ResizeObserver = SpyResizeObserver as unknown as typeof ResizeObserver;

    const { container } = render(
      <Segmented defaultValue="a" options={['a', 'b']} variant="a2ui" />,
    );
    await flushMicrotasks();

    expect(observerCount).toBe(0);
    const group = container.querySelector<HTMLElement>('[role="group"]')!;
    expect(group.style.getPropertyValue('--active-item-left')).toBe('');
  });
});
