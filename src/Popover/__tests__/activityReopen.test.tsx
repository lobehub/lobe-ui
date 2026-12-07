/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { motion } from 'motion/react';
import { Activity, memo, type ReactNode, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ConfigProvider from '@/ConfigProvider';

import { usePopoverContext } from '../context';
import Popover from '../Popover';

const createdHandleSubscribeSpies: Array<ReturnType<typeof vi.spyOn>> = [];

vi.mock('@base-ui/react/popover', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@base-ui/react/popover')>();
  return {
    ...actual,
    Popover: {
      ...actual.Popover,
      createHandle: (...args: Parameters<typeof actual.Popover.createHandle>) => {
        const handle = actual.Popover.createHandle(...args);
        const internalHandle = handle as typeof handle & {
          subscribeStore: (listener: () => void) => () => void;
        };
        createdHandleSubscribeSpies.push(vi.spyOn(internalHandle, 'subscribeStore'));
        return handle;
      },
    },
  };
});

vi.mock('@/styles/css', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/styles/css')>();
  return {
    ...actual,
    createStaticStyles: vi.fn((fn: any) => {
      const result = fn({ css: () => '', cssVar: {} });
      return new Proxy(result, {
        get: (target, key) => target[key as keyof typeof target] || '',
      });
    }),
  };
});

const renderWithProvider = (node: ReactNode) =>
  render(<ConfigProvider motion={motion}>{node}</ConfigProvider>);

const PopoverContentWithClose = () => {
  const { close } = usePopoverContext();
  return (
    <div>
      <span>activity-popover-content</span>
      <button type="button" onClick={close}>
        close-popover
      </button>
    </div>
  );
};

const POPOVER_CONTENT = <PopoverContentWithClose />;

const MemoizedPopoverPanel = memo<{ tick: number }>(({ tick }) => (
  <Popover content={POPOVER_CONTENT} trigger="click">
    <button data-tick={tick} type="button">
      open-popover
    </button>
  </Popover>
));

const ActivityPopoverHarness = () => {
  const [visible, setVisible] = useState(true);
  const [tick, setTick] = useState(0);

  return (
    <div>
      <button type="button" onClick={() => setVisible((v) => !v)}>
        toggle-activity
      </button>
      <button type="button" onClick={() => setTick((t) => t + 1)}>
        bump-tick
      </button>
      <Activity mode={visible ? 'visible' : 'hidden'}>
        <MemoizedPopoverPanel tick={tick} />
      </Activity>
    </div>
  );
};

describe('Popover inside React Activity', () => {
  afterEach(() => {
    cleanup();
    createdHandleSubscribeSpies.length = 0;
  });

  it('still opens on click and closes via context after Activity hide, hidden rerender, and show', async () => {
    renderWithProvider(<ActivityPopoverHarness />);

    const trigger = screen.getByRole('button', { name: 'open-popover' });
    const toggleActivity = screen.getByRole('button', { name: 'toggle-activity' });
    const bumpTick = screen.getByRole('button', { name: 'bump-tick' });

    // Initial visible open & close works
    await act(async () => {
      fireEvent.pointerDown(trigger, { button: 0, pointerType: 'mouse' });
      fireEvent.click(trigger);
    });
    await waitFor(() => {
      expect(screen.getByText('activity-popover-content')).toBeTruthy();
    });

    await act(async () => {
      fireEvent.click(screen.getByText('close-popover'));
    });
    await waitFor(() => {
      expect(screen.queryByText('activity-popover-content')).toBeNull();
    });

    // Switch Activity to hidden
    await act(async () => {
      fireEvent.click(toggleActivity);
    });

    // Trigger a rerender while hidden
    await act(async () => {
      fireEvent.click(bumpTick);
    });

    // Switch Activity back to visible
    await act(async () => {
      fireEvent.click(toggleActivity);
    });

    // Trigger should still open the popover after becoming visible again
    await act(async () => {
      fireEvent.pointerDown(trigger, { button: 0, pointerType: 'mouse' });
      fireEvent.click(trigger);
    });
    await waitFor(() => {
      expect(screen.getByText('activity-popover-content')).toBeTruthy();
    });

    // Context close() via internal handle should also still work
    await act(async () => {
      fireEvent.click(screen.getByText('close-popover'));
    });
    await waitFor(() => {
      expect(screen.queryByText('activity-popover-content')).toBeNull();
    });
  });

  it('does not bind the in-root trigger to the internal handle store', () => {
    renderWithProvider(
      <Popover content={POPOVER_CONTENT} trigger="click">
        <button type="button">open-popover</button>
      </Popover>,
    );

    expect(createdHandleSubscribeSpies).toHaveLength(1);
    // The internal handle is attached to PopoverRoot for context.close(),
    // while the in-root trigger must read PopoverRootContext directly instead of
    // subscribing via usePopupHandleStore (which desyncs under React 19.0-19.2 <Activity>).
    expect(createdHandleSubscribeSpies[0]).not.toHaveBeenCalled();
  });
});
