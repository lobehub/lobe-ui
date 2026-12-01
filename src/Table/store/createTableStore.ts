import type { Key } from 'react';

export interface SelectionSummary {
  checked: boolean;
  disabled: boolean;
  indeterminate: boolean;
}

export interface TableStoreState {
  expandedKeys: ReadonlySet<Key>;
  halfSelectedKeys: ReadonlySet<Key>;
  hover: readonly [number, number];
  selectedKeys: ReadonlySet<Key>;
  selectionSummary: SelectionSummary;
  sortedColumns: ReadonlySet<string>;
}

export interface TableStore {
  getState: () => TableStoreState;
  setState: (patch: Partial<TableStoreState>) => void;
  subscribe: (listener: () => void) => () => void;
  subscribeHover: (start: number, end: number, listener: () => void) => () => void;
}

const EMPTY_KEYS: ReadonlySet<Key> = new Set();
const EMPTY_COLUMNS: ReadonlySet<string> = new Set();
const NO_HOVER = [-1, -1] as const;
const EMPTY_SUMMARY: SelectionSummary = { checked: false, disabled: false, indeterminate: false };

export const createTableStore = (initial?: Partial<TableStoreState>): TableStore => {
  let state: TableStoreState = {
    expandedKeys: EMPTY_KEYS,
    halfSelectedKeys: EMPTY_KEYS,
    hover: NO_HOVER,
    selectedKeys: EMPTY_KEYS,
    selectionSummary: EMPTY_SUMMARY,
    sortedColumns: EMPTY_COLUMNS,
    ...initial,
  };
  const listeners = new Set<() => void>();
  const hoverListeners = new Map<number, Set<() => void>>();

  const notifyHoverRange = (
    range: readonly [number, number] | undefined,
    notified: Set<() => void>,
  ) => {
    if (!range || range[0] < 0) return;
    for (let row = range[0]; row <= range[1]; row += 1) {
      const bucket = hoverListeners.get(row);
      if (!bucket) continue;
      bucket.forEach((listener) => {
        if (!notified.has(listener)) {
          notified.add(listener);
          listener();
        }
      });
    }
  };

  return {
    getState: () => state,
    setState: (patch) => {
      const prevHover = state.hover;
      const nextHover = patch.hover;
      const hoverChanged =
        nextHover !== undefined && (nextHover[0] !== prevHover[0] || nextHover[1] !== prevHover[1]);
      let otherChanged = false;
      for (const key of Object.keys(patch) as (keyof TableStoreState)[]) {
        if (key === 'hover') continue;
        if (!Object.is(patch[key], state[key])) {
          otherChanged = true;
          break;
        }
      }
      if (!hoverChanged && !otherChanged) return;
      state = { ...state, ...patch };
      if (otherChanged) listeners.forEach((listener) => listener());
      if (hoverChanged) {
        const notified = new Set<() => void>();
        notifyHoverRange(prevHover, notified);
        notifyHoverRange(nextHover, notified);
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    subscribeHover: (start, end, listener) => {
      for (let row = start; row <= end; row += 1) {
        let bucket = hoverListeners.get(row);
        if (!bucket) {
          bucket = new Set();
          hoverListeners.set(row, bucket);
        }
        bucket.add(listener);
      }
      return () => {
        for (let row = start; row <= end; row += 1) {
          const bucket = hoverListeners.get(row);
          if (!bucket) continue;
          bucket.delete(listener);
          if (bucket.size === 0) hoverListeners.delete(row);
        }
      };
    },
  };
};
