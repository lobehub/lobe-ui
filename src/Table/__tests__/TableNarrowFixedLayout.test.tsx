import { act, cleanup, render } from '@testing-library/react';
import { motion } from 'motion/react';
import { afterAll, afterEach, beforeAll, expect, test } from 'vitest';

import ConfigProvider from '@/ConfigProvider';

import Table from '../Table';
import type { TableColumn, TableProps } from '../type';

interface Row {
  calls: number;
  id: string;
  model: string;
  owner: string;
  provider: string;
  spend: number;
  status: string;
}

const dataSource: Row[] = [
  {
    calls: 1000,
    id: '1',
    model: 'openai-model-01',
    owner: 'Ada',
    provider: 'OpenAI',
    spend: 5,
    status: 'Online',
  },
];

const columns: TableColumn<Row>[] = [
  { dataIndex: 'id', title: '#', width: 56 },
  { dataIndex: 'model', ellipsis: true, title: 'Model', width: 200 },
  { dataIndex: 'provider', title: 'Provider' },
  { dataIndex: 'status', title: 'Status' },
  { dataIndex: 'owner', title: 'Owner' },
  { dataIndex: 'calls', title: 'Calls' },
  { dataIndex: 'spend', title: 'Spend' },
  { key: 'action', title: 'Action', width: 120 },
];

let containerWidth = 0;
const offsetWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')!;
const originalResizeObserver = globalThis.ResizeObserver;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get: () => containerWidth,
  });
});

afterAll(() => {
  globalThis.ResizeObserver = originalResizeObserver;
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', offsetWidth);
});

afterEach(cleanup);

const renderAt = (width: number, props?: Partial<TableProps<Row>>) => {
  containerWidth = width;
  const { container } = render(
    <ConfigProvider motion={motion}>
      <Table columns={columns} dataSource={dataSource} rowKey="id" {...props} />
    </ConfigProvider>,
  );
  return {
    scroller: container.querySelector<HTMLElement>('.lobe-table-content')!,
    table: container.querySelector('table')!,
  };
};

test('scrolls sideways when set widths leave the other columns no room', () => {
  const { scroller, table } = renderAt(376);
  expect(table.style.tableLayout).toBe('fixed');
  expect(table.style.width).toBe('976px');
  expect(scroller.style.overflowX).toBe('auto');
});

test('keeps the widened table from stretching a content-sized parent', () => {
  const frame = renderAt(376).table.closest<HTMLElement>('[data-table-wrapper]')!;
  expect(frame.style.gridTemplateColumns).toBe('minmax(0, 1fr)');
  cleanup();
  const wideFrame = renderAt(1200).table.closest<HTMLElement>('[data-table-wrapper]')!;
  expect(wideFrame.getAttribute('style')).toBeNull();
});

test('keeps filling the container when every column has room', () => {
  const { scroller, table } = renderAt(1200);
  expect(table.style.tableLayout).toBe('fixed');
  expect(table.style.width).toBe('');
  expect(scroller.style.overflowX).toBe('');
});

test('leaves a narrow table alone while the shared width stays readable', () => {
  const { table } = renderAt(376, {
    columns: [
      { dataIndex: 'model', ellipsis: true, title: 'Model' },
      { dataIndex: 'provider', title: 'Provider' },
      { dataIndex: 'status', title: 'Status' },
      { dataIndex: 'owner', title: 'Owner' },
    ],
  });
  expect(table.style.width).toBe('');
});

test('counts percentage widths against the widened table', () => {
  const { table } = renderAt(400, {
    columns: [
      { dataIndex: 'model', ellipsis: true, title: 'Model', width: '75%' },
      { dataIndex: 'provider', title: 'Provider' },
      { dataIndex: 'status', title: 'Status' },
    ],
  });
  expect(table.style.width).toBe('960px');
});

test('an explicit scroll.x wins', () => {
  const { table } = renderAt(376, { scroll: { x: 640 } });
  expect(table.style.width).toBe('640px');
});

test('auto layout is not touched', () => {
  const { table } = renderAt(376, { tableLayout: 'auto' });
  expect(table.style.width).toBe('');
});

test('starts and stops scrolling as the container is resized', () => {
  const callbacks = new Set<() => void>();
  const previous = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    constructor(callback: () => void) {
      callbacks.add(callback);
    }
    disconnect() {}
    observe() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
  try {
    const { table } = renderAt(1200);
    const resizeTo = (width: number) => {
      containerWidth = width;
      act(() => callbacks.forEach((callback) => callback()));
    };
    resizeTo(376);
    expect(table.style.width).toBe('976px');
    resizeTo(1200);
    expect(table.style.width).toBe('');
  } finally {
    globalThis.ResizeObserver = previous;
  }
});
