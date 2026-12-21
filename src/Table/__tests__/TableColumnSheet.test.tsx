import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { afterAll, afterEach, beforeAll, describe, expect, test, vi } from 'vitest';

import ConfigProvider from '@/ConfigProvider';

import Table from '../Table';
import type { TableColumn, TableProps } from '../type';

interface Row {
  calls: number;
  id: string;
  provider: string;
}

const rows: Row[] = [
  { calls: 30, id: 'a', provider: 'OpenAI' },
  { calls: 10, id: 'b', provider: 'Google' },
  { calls: 20, id: 'c', provider: 'OpenAI' },
];

const providerColumn: TableColumn<Row> = {
  dataIndex: 'provider',
  filters: [
    { text: 'OpenAI', value: 'OpenAI' },
    { text: 'Google', value: 'Google' },
  ],
  onFilter: (value, record) => record.provider === value,
  sorter: (a, b) => a.provider.localeCompare(b.provider),
  title: 'Provider',
};
const callsColumn: TableColumn<Row> = {
  dataIndex: 'calls',
  sorter: (a, b) => a.calls - b.calls,
  title: 'Calls',
};
const columns: TableColumn<Row>[] = [{ dataIndex: 'id', title: 'ID' }, providerColumn, callsColumn];

const originalMatchMedia = window.matchMedia;
const originalResizeObserver = globalThis.ResizeObserver;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    addEventListener() {},
    matches: query === '(max-width: 575px)',
    media: query,
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
  globalThis.ResizeObserver = originalResizeObserver;
});

afterEach(cleanup);

const renderTable = (props: Partial<TableProps<Row>> = {}) =>
  render(
    <ConfigProvider motion={motion}>
      <Table columns={columns} dataSource={rows} pagination={false} rowKey="id" {...props} />
    </ConfigProvider>,
  );

const ids = () =>
  [...document.querySelectorAll('tbody tr[data-row-key]')].map((row) =>
    row.getAttribute('data-row-key'),
  );
const openSheet = (name: RegExp) => {
  fireEvent.click(screen.getByRole('button', { name }));
  return screen.getByRole('dialog');
};
const option = (role: 'checkbox' | 'radio', name: string) =>
  within(screen.getByRole('dialog')).getByRole(role, { name });
const button = (name: string) => within(screen.getByRole('dialog')).getByRole('button', { name });

describe('Table column sheet on a phone', () => {
  test('the header opens one sheet instead of the sort and filter icons', () => {
    renderTable();
    expect(screen.queryByRole('button', { name: 'Filter Provider' })).toBeNull();
    fireEvent.click(screen.getByText('Provider'));
    expect(option('radio', 'Ascending')).toBeTruthy();
    expect(option('checkbox', 'OpenAI')).toBeTruthy();
  });

  test('picking an order sorts at once and closes a sort-only sheet', async () => {
    const onChange = vi.fn();
    renderTable({ onChange });
    openSheet(/^Calls/);
    fireEvent.click(option('radio', 'Descending'));
    expect(ids()).toEqual(['a', 'c', 'b']);
    expect(onChange.mock.calls[0][2]).toMatchObject({ field: 'calls', order: 'descend' });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    openSheet(/^Calls/);
    expect(option('radio', 'Descending').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(option('radio', 'Default order'));
    expect(ids()).toEqual(['a', 'b', 'c']);
  });

  test('offers only the allowed directions', () => {
    renderTable({
      columns: [{ ...callsColumn, sortDirections: ['ascend', 'descend', 'ascend'] }],
    });
    openSheet(/^Calls/);
    expect(screen.getAllByRole('radio').map((node) => node.textContent)).toEqual([
      'Ascending',
      'Descending',
    ]);
  });

  test('the draft waits for the button, which counts the rows it would leave', async () => {
    renderTable();
    openSheet(/^Provider/);
    expect(button('Show results (3)')).toBeTruthy();
    fireEvent.click(option('checkbox', 'OpenAI'));
    expect(ids()).toHaveLength(3);
    fireEvent.click(button('Show results (2)'));
    expect(ids()).toEqual(['a', 'c']);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(screen.getByRole('button', { name: /^Provider/ }).textContent).toBe('1');
  });

  test('sorting from the sheet keeps the filter draft when both are controlled', () => {
    const onChange = vi.fn();
    const Controlled = () => {
      const [filteredValue, setFilteredValue] = useState<string[] | null>(null);
      const [order, setOrder] = useState<'ascend' | 'descend' | null>(null);
      return (
        <Table<Row>
          columns={[{ ...providerColumn, filteredValue: filteredValue ?? [], sortOrder: order }]}
          dataSource={rows}
          pagination={false}
          rowKey="id"
          onChange={(_, filters, sorter) => {
            onChange(filters, sorter);
            setFilteredValue(filters.provider as string[] | null);
            setOrder((sorter as { order?: 'ascend' | 'descend' }).order ?? null);
          }}
        />
      );
    };
    render(
      <ConfigProvider motion={motion}>
        <Controlled />
      </ConfigProvider>,
    );
    openSheet(/^Provider/);
    fireEvent.click(option('checkbox', 'OpenAI'));
    fireEvent.click(option('radio', 'Descending'));
    expect(option('checkbox', 'OpenAI').getAttribute('aria-checked')).toBe('true');
    fireEvent.click(button('Show results (2)'));
    expect(onChange.mock.lastCall![0]).toEqual({ provider: ['OpenAI'] });
    expect(onChange.mock.lastCall![1]).toMatchObject({ order: 'descend' });
  });

  test.each([
    ['server total', { pagination: { total: 80 } }],
    ['a filter without onFilter', { columns: [{ ...providerColumn, onFilter: undefined }] }],
  ] as [string, Partial<TableProps<Row>>][])('says Apply with %s', (_, props) => {
    renderTable(props);
    openSheet(/^Provider/);
    expect(button('Apply')).toBeTruthy();
  });

  test('a custom confirm text wins over the count', () => {
    renderTable({ locale: { filterConfirm: 'Done' } });
    openSheet(/^Provider/);
    expect(button('Done')).toBeTruthy();
  });

  test.each([
    [true, ['a', 'c']],
    [false, ['a', 'b', 'c']],
  ])('closing with filterOnClose: %s leaves %j', async (filterOnClose, expected) => {
    renderTable({ columns: [{ ...providerColumn, filterOnClose }] });
    openSheet(/^Provider/);
    fireEvent.click(option('checkbox', 'OpenAI'));
    fireEvent.click(button('Close'));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(ids()).toEqual(expected);
  });

  test('dragging the header down past the threshold closes, a short drag does not', async () => {
    renderTable();
    const title = within(openSheet(/^Calls/)).getByRole('heading');
    const drag = (distance: number) =>
      act(() => {
        const at = (clientY: number) => ({ button: 0, clientY, isPrimary: true, pointerId: 1 });
        fireEvent.pointerDown(title, at(0));
        fireEvent.pointerMove(title, at(distance));
        fireEvent.pointerUp(title, at(distance));
      });
    drag(12);
    expect(screen.queryByRole('dialog')).not.toBeNull();
    drag(200);
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  test('typing in the filter search makes room for the matches', () => {
    renderTable({ columns: [{ ...providerColumn, filterSearch: true }] });
    openSheet(/^Provider/);
    const search = screen.getByPlaceholderText('Search in filters');
    fireEvent.change(search, { target: { value: 'goo' } });
    expect(screen.queryByRole('radio')).toBeNull();
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByPlaceholderText('Search in filters')).toBe(search);
  });

  test('a custom filterDropdown keeps its own buttons', async () => {
    renderTable({
      columns: [
        {
          ...providerColumn,
          filterDropdown: ({ confirm, setSelectedKeys }) => (
            <button
              type="button"
              onClick={() => {
                setSelectedKeys(['Google']);
                confirm();
              }}
            >
              Only Google
            </button>
          ),
        },
      ],
    });
    openSheet(/^Provider/);
    expect(
      within(screen.getByRole('dialog')).queryByRole('button', { name: /results|Apply/ }),
    ).toBeNull();
    fireEvent.click(button('Only Google'));
    expect(ids()).toEqual(['b']);
  });
});
