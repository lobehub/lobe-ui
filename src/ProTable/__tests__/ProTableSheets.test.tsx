import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { motion } from 'motion/react';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';

import ConfigProvider from '@/ConfigProvider';

import ProTable from '../ProTable';
import type { ProColumns, ProTableProps } from '../type';

interface Row {
  id: string;
  name: string;
  owner: string;
}

const columns: ProColumns<Row>[] = [
  { dataIndex: 'name', title: 'Name' },
  { dataIndex: 'owner', title: 'Owner' },
];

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
    addListener() {},
    matches: query === '(max-width: 575px)',
    media: query,
    removeEventListener() {},
    removeListener() {},
  })) as unknown as typeof window.matchMedia;
});

afterAll(() => {
  window.matchMedia = originalMatchMedia;
  globalThis.ResizeObserver = originalResizeObserver;
});

afterEach(cleanup);

const renderTable = (
  onSizeChange?: (size: string) => void,
  props: Partial<ProTableProps<Row>> = {},
) =>
  render(
    <ConfigProvider motion={motion}>
      <ProTable<Row>
        columns={columns}
        dataSource={[{ id: '1', name: 'gateway', owner: 'Ada' }]}
        rowKey="id"
        search={false}
        onSizeChange={onSizeChange}
        {...props}
      />
    </ConfigProvider>,
  );

const openOption = (index: number) => {
  fireEvent.click(document.querySelectorAll('.lobe-pro-table-options button')[index]);
  return within(screen.getByRole('dialog'));
};
const headers = () => [...document.querySelectorAll('thead th')].map((th) => th.textContent);

it('opens column settings in a sheet on a phone, without the pin actions', () => {
  renderTable();
  const sheet = openOption(2);
  expect(sheet.getByRole('heading', { name: 'Column settings' })).toBeTruthy();
  expect(sheet.queryByRole('button', { name: 'Pin to start' })).toBeNull();
  fireEvent.click(sheet.getByRole('checkbox', { name: 'Owner' }));
  expect(headers()).toEqual(['Name']);
  fireEvent.click(sheet.getByRole('button', { name: 'Reset' }));
  expect(headers()).toEqual(['Name', 'Owner']);
});

it('opens density in a sheet and closes it on a pick', async () => {
  const onSizeChange = vi.fn();
  renderTable(onSizeChange);
  fireEvent.click(openOption(1).getByRole('menuitemradio', { name: 'Compact' }));
  expect(onSizeChange).toHaveBeenCalledWith('small');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

it('hides a column from its header sheet', async () => {
  renderTable();
  fireEvent.click(screen.getByRole('button', { name: 'Owner: Column options' }));
  fireEvent.click(
    within(screen.getByRole('dialog')).getByRole('button', { name: 'Hide this column' }),
  );
  await waitFor(() => expect(headers()).toEqual(['Name']));
  expect(screen.queryByRole('button', { name: 'Name: Column options' })).toBeNull();
});

it('locks the list title in the column settings', () => {
  renderTable(undefined, { mobileView: 'auto' });
  const sheet = openOption(2);
  expect(sheet.queryByRole('checkbox', { name: 'Name' })).toBeNull();
  expect(sheet.getByText('Title')).toBeTruthy();
  expect(sheet.getByRole('checkbox', { name: 'Owner' })).toBeTruthy();
});

it('places value types in the list without listSlot', () => {
  renderTable(undefined, {
    columns: [
      { title: '#', valueType: 'index' },
      { dataIndex: 'name', title: 'Name' },
      { dataIndex: 'owner', title: 'Owner', valueEnum: { Ada: { text: 'Ada L.' } } },
      { dataIndex: 'spend', title: 'Spend', valueType: 'money' },
      { render: () => [<button key="edit">Edit</button>], title: 'Action', valueType: 'option' },
    ],
    dataSource: [{ id: '1', name: 'gateway', owner: 'Ada', spend: 5 } as Row],
    mobileView: 'list',
  });
  expect(screen.getByRole('listitem').textContent).toBe('gateway¥5.00Ada L.');
});
