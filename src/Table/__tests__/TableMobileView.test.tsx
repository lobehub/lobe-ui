import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { motion } from 'motion/react';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import ConfigProvider from '@/ConfigProvider';

import { resolveListSlots } from '../mobile/listSlots';
import Table from '../Table';
import type { TableColumn, TableProps } from '../type';

interface Row {
  calls: number;
  children?: Row[];
  id: string;
  model: string;
  provider: string;
  spend: number;
}

const rows: Row[] = [
  { calls: 30, id: 'a', model: 'gpt', provider: 'OpenAI', spend: 1 },
  { calls: 10, id: 'b', model: 'gemini', provider: 'Google', spend: 3 },
  { calls: 20, id: 'c', model: 'o4', provider: 'OpenAI', spend: 2 },
];

const onEdit = vi.fn();
const model: TableColumn<Row> = { dataIndex: 'model', title: 'Model' };
const provider: TableColumn<Row> = {
  dataIndex: 'provider',
  filters: [
    { text: 'OpenAI', value: 'OpenAI' },
    { text: 'Google', value: 'Google' },
  ],
  onFilter: (value, record) => record.provider === value,
  title: 'Provider',
};
const spend: TableColumn<Row> = {
  align: 'right',
  dataIndex: 'spend',
  render: (value: number) => `$${value}`,
  sorter: (a, b) => a.spend - b.spend,
  title: 'Spend',
};
const calls: TableColumn<Row> = {
  align: 'right',
  dataIndex: 'calls',
  sorter: (a, b) => a.calls - b.calls,
  title: 'Calls',
};
const actions: TableColumn<Row> = {
  key: 'actions',
  render: (_, record) => (
    <button type="button" onClick={() => onEdit(record.id)}>
      Edit
    </button>
  ),
  title: 'Actions',
};
const columns = [model, provider, spend, calls, actions];

const originalMatchMedia = window.matchMedia;
const originalResizeObserver = globalThis.ResizeObserver;
let phone = true;

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as unknown as typeof ResizeObserver;
  window.matchMedia = ((query: string) => ({
    addEventListener() {},
    matches: phone && query === '(max-width: 575px)',
    media: query,
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
  globalThis.ResizeObserver = originalResizeObserver;
});

beforeEach(() => {
  phone = true;
  onEdit.mockClear();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const renderTable = (props: Partial<TableProps<Row>> = {}) =>
  render(
    <ConfigProvider motion={motion}>
      <Table columns={columns} dataSource={rows} mobileView="auto" rowKey="id" {...props} />
    </ConfigProvider>,
  );

const items = () => screen.queryAllByRole('listitem');
const ids = () => items().map((item) => item.getAttribute('data-row-key'));
const target = (index: number) => items()[index].querySelector<HTMLElement>('[data-row-target]')!;
const dialog = () => within(screen.getByRole('dialog'));
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

const at = (clientX: number, clientY = 0) => ({
  button: 0,
  clientX,
  clientY,
  isPrimary: true,
  pointerId: 1,
});

describe('when the list is used', () => {
  test('the table stays by default', () => {
    renderTable({ mobileView: undefined });
    expect(screen.getByRole('table')).toBeTruthy();
    expect(items()).toHaveLength(0);
  });

  test('auto stays a table on a wide screen', () => {
    phone = false;
    renderTable();
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Filter' })).toBeNull();
  });

  test('auto starts as a list and switches both ways', () => {
    renderTable();
    expect(ids()).toEqual(['a', 'b', 'c']);
    fireEvent.click(screen.getByTitle('Table'));
    expect(screen.getByRole('table')).toBeTruthy();
    expect(items()).toHaveLength(0);
    fireEvent.click(screen.getByTitle('List'));
    expect(items()).toHaveLength(3);
  });

  test('list has no switch', () => {
    renderTable({ mobileView: 'list' });
    expect(items()).toHaveLength(3);
    expect(screen.queryByTitle('Table')).toBeNull();
  });

  test.each([
    ['merged cells', { columns: [{ ...model, onCell: () => ({ rowSpan: 2 }) }, provider] }],
    ['custom components', { components: { body: { row: 'tr' } } }],
  ] as [string, Partial<TableProps<Row>>][])('%s keep the table', (_, props) => {
    renderTable({ mobileView: 'list', ...props });
    expect(screen.getByRole('table')).toBeTruthy();
    expect(items()).toHaveLength(0);
  });
});

describe('slots', () => {
  const leaf = (column: TableColumn<Row>, id: string) =>
    ({ column: { source: { column, id, kind: 'data' } }, key: id }) as never;
  const keysOf = (list: TableColumn<Row>[], sorted: string[] = []) => {
    const slots = resolveListSlots(
      list.map((column) => leaf(column, String(column.key ?? (column as any).dataIndex))),
      new Set(sorted),
    );
    return {
      actions: slots.actions?.key,
      metas: slots.metas.map(({ key }) => key),
      title: slots.title?.key,
      values: slots.values.map(({ key }) => key),
    };
  };

  test('come from the column fields', () => {
    expect(keysOf(columns)).toEqual({
      actions: 'actions',
      metas: ['provider'],
      title: 'model',
      values: ['spend', 'calls'],
    });
  });

  test('the sorted column leads the values', () => {
    expect(keysOf(columns, ['calls']).values).toEqual(['calls', 'spend']);
    expect(
      keysOf([model, { ...calls, align: undefined, listSlot: false }], ['calls']).values,
    ).toEqual(['calls']);
  });

  test('listSlot wins over the fields', () => {
    expect(
      keysOf([{ ...model, listSlot: 'meta' }, { ...provider, listSlot: 'title' }, spend, calls]),
    ).toEqual({
      actions: undefined,
      metas: ['model'],
      title: 'provider',
      values: ['spend', 'calls'],
    });
    expect(keysOf([model, provider, { ...spend, listSlot: false }]).values).toEqual([]);
  });

  test('without filters the next two columns fill the second line', () => {
    const plain = ['one', 'two', 'three'].map((dataIndex) => ({ dataIndex, title: dataIndex }));
    expect(keysOf([model, ...plain]).metas).toEqual(['one', 'two']);
  });
});

describe('rows', () => {
  test('a tap opens the details with every column and the actions', async () => {
    renderTable();
    fireEvent.click(target(1));
    const sheet = dialog();
    expect(sheet.getByRole('heading', { name: 'gemini' })).toBeTruthy();
    expect(sheet.getAllByRole('term').map((node) => node.textContent)).toEqual([
      'Provider',
      'Spend',
      'Calls',
    ]);
    expect(sheet.getByText('$3')).toBeTruthy();
    fireEvent.click(sheet.getByRole('button', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledWith('b');
    fireEvent.click(sheet.getByRole('button', { name: 'Close' }));
    await closed();
  });

  test('expandedRowRender shows in the details', () => {
    renderTable({ expandable: { expandedRowRender: ({ id }) => `More about ${id}` } });
    fireEvent.click(target(0));
    expect(dialog().getByText('More about a')).toBeTruthy();
  });

  test('onRow click wins the tap and details move to a button', () => {
    const onClick = vi.fn();
    renderTable({ onRow: () => ({ onClick }) });
    fireEvent.click(target(0));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(within(items()[0]).getByRole('button', { name: 'Details' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  test('controls inside a cell do not open the details', () => {
    renderTable({
      columns: [
        { ...model, render: (value) => <button type="button">Copy {value}</button> },
        spend,
      ],
    });
    fireEvent.click(screen.getByText('Copy gpt'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('a tree row expands in place', () => {
    renderTable({ dataSource: [{ ...rows[0], children: [rows[1]] }] });
    expect(ids()).toEqual(['a']);
    fireEvent.click(target(0));
    expect(ids()).toEqual(['a', 'b']);
    expect(target(0).getAttribute('aria-expanded')).toBe('true');
  });

  test('renderListItem replaces the content', () => {
    renderTable({ renderListItem: (record) => <b>Custom {record.id}</b> });
    expect(screen.getByText('Custom a')).toBeTruthy();
    fireEvent.click(target(0));
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  test('a left swipe reveals the actions, the next tap only closes them', () => {
    renderTable();
    const row = items()[0];
    expect(within(row).queryByText('Edit')).toBeNull();
    fireEvent.pointerDown(row, at(200));
    fireEvent.pointerMove(row, at(150));
    fireEvent.pointerMove(row, at(50));
    fireEvent.pointerUp(row, at(50));
    const panel = within(row).getByText('Edit').parentElement!;
    expect(panel.hasAttribute('inert')).toBe(false);
    fireEvent.click(target(1));
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('a vertical move is a scroll, not a swipe', () => {
    renderTable();
    const row = items()[0];
    fireEvent.pointerDown(row, at(200, 0));
    fireEvent.pointerMove(row, at(190, 40));
    fireEvent.pointerMove(row, at(50, 40));
    fireEvent.pointerUp(row, at(50, 40));
    expect(within(row).queryByText('Edit')).toBeNull();
  });
});

describe('selection', () => {
  const press = (index: number, move = 0) => {
    vi.useFakeTimers();
    fireEvent.pointerDown(items()[index], at(0));
    if (move) fireEvent.pointerMove(items()[index], at(0, move));
    vi.advanceTimersByTime(600);
    fireEvent.pointerUp(items()[index], at(0, move));
    vi.advanceTimersByTime(100);
    vi.useRealTimers();
  };

  test('a long press selects the row, taps toggle, cancel clears', async () => {
    const onChange = vi.fn();
    renderTable({ rowSelection: { onChange } });
    press(1);
    await waitFor(() => expect(screen.getByText('1 selected')).toBeTruthy());
    expect(onChange.mock.lastCall![0]).toEqual(['b']);
    fireEvent.click(screen.getByRole('checkbox', { name: 'gpt' }));
    expect(onChange.mock.lastCall![0]).toEqual(['b', 'a']);
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Select current page' }));
    expect(onChange.mock.lastCall![0]).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onChange.mock.lastCall![0]).toEqual([]);
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  test('moving the finger cancels the long press', () => {
    const onChange = vi.fn();
    renderTable({ rowSelection: { onChange } });
    press(0, 40);
    expect(onChange).not.toHaveBeenCalled();
  });

  test('the toolbar button starts selecting, disabled rows stay out', () => {
    const onChange = vi.fn();
    renderTable({
      rowSelection: { getCheckboxProps: ({ id }) => ({ disabled: id === 'a' }), onChange },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Select rows' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'gpt' }));
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'o4' }));
    expect(onChange.mock.lastCall![0]).toEqual(['c']);
  });
});

describe('filter and sort sheets', () => {
  const searchable = {
    ...provider,
    dataIndex: 'model',
    filterSearch: true,
    filters: rows.map((row) => ({ text: row.model, value: row.model })),
    key: 'name',
    onFilter: (value: unknown, record: Row) => record.model === value,
    title: 'Name',
  } as TableColumn<Row>;

  test('several filters apply in one change', async () => {
    const onChange = vi.fn();
    renderTable({ columns: [model, provider, searchable, spend], onChange });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    fireEvent.click(dialog().getByRole('button', { name: 'OpenAI' }));
    expect(dialog().getByRole('button', { name: 'Show results (2)' })).toBeTruthy();
    fireEvent.click(dialog().getByRole('button', { name: /^Name/ }));
    fireEvent.click(dialog().getByRole('checkbox', { name: 'gpt' }));
    fireEvent.click(dialog().getByRole('button', { name: 'Back' }));
    expect(dialog().getByRole('button', { name: /^Name/ }).textContent).toContain('gpt');
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(dialog().getByRole('button', { name: 'Show results (1)' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.lastCall![1]).toMatchObject({ name: ['gpt'], provider: ['OpenAI'] });
    await closed();
    expect(ids()).toEqual(['a']);
    expect(screen.getByRole('button', { name: 'Filter · 2' })).toBeTruthy();
  });

  test('closing applies, except for columns with filterOnClose: false', async () => {
    renderTable({
      columns: [
        model,
        { ...provider, filterOnClose: false },
        { ...searchable, filterSearch: false },
      ],
    });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    fireEvent.click(dialog().getByRole('button', { name: 'Google' }));
    fireEvent.click(dialog().getByRole('button', { name: 'gpt' }));
    fireEvent.click(dialog().getByRole('button', { name: 'Close' }));
    await closed();
    expect(ids()).toEqual(['a']);
  });

  test('server data says Apply', () => {
    renderTable({ pagination: { total: 90 } });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));
    expect(dialog().getByRole('button', { name: 'Apply' })).toBeTruthy();
  });

  test('an empty result offers to clear the filters', () => {
    renderTable({ columns: [model, { ...provider, defaultFilteredValue: ['Nobody'] }] });
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(ids()).toHaveLength(3);
  });

  test('sorting moves the sorted column to the end of the first line', async () => {
    const onChange = vi.fn();
    renderTable({ onChange });
    fireEvent.click(screen.getByRole('button', { name: 'Sort' }));
    const group = dialog().getByRole('radiogroup', { name: 'Calls' });
    fireEvent.click(within(group).getByRole('radio', { name: 'Descending' }));
    await closed();
    expect(ids()).toEqual(['a', 'c', 'b']);
    expect(items()[0].textContent).toMatch(/^gpt30.*Spend\$1/);
    fireEvent.click(screen.getByRole('button', { name: 'Sort' }));
    fireEvent.click(dialog().getByRole('button', { name: 'Default order' }));
    await closed();
    expect(ids()).toEqual(['a', 'b', 'c']);
    expect(onChange.mock.lastCall![2].order).toBeUndefined();
  });
});

describe('pager', () => {
  const many = Array.from({ length: 45 }, (_, index) => ({ ...rows[0], id: String(index + 1) }));

  test('moves, jumps and changes the page size', async () => {
    const onChange = vi.fn();
    renderTable({ dataSource: many, pagination: { onChange } });
    expect(screen.getByText('1-10 / 45')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onChange).toHaveBeenLastCalledWith(2, 10);
    fireEvent.click(screen.getByRole('button', { name: '2 / 5' }));
    fireEvent.click(dialog().getByRole('button', { name: '5' }));
    await closed();
    expect(screen.getByText('41-45 / 45')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '5 / 5' }));
    fireEvent.click(dialog().getByRole('button', { name: '20' }));
    expect(onChange).toHaveBeenLastCalledWith(3, 20);
  });

  test('a long table jumps by typing', async () => {
    renderTable({ pagination: { total: 5000 } });
    fireEvent.click(screen.getByRole('button', { name: '1 / 500' }));
    const input = dialog().getByRole('textbox', { name: 'Go to page' });
    fireEvent.change(input, { target: { value: '320' } });
    fireEvent.click(dialog().getByRole('button', { name: 'Go to page' }));
    await closed();
    expect(screen.getByRole('button', { name: '320 / 500' })).toBeTruthy();
  });

  test('pagination={false} hides it', () => {
    renderTable({ pagination: false });
    expect(screen.queryByRole('button', { name: 'Next page' })).toBeNull();
  });
});
