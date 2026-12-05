import { cleanup, fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import ConfigProvider from '@/ConfigProvider';

import Table from '../Table';

const MotionWrapper = ({ children }: { children: ReactNode }) => (
  <ConfigProvider motion={motion}>{children}</ConfigProvider>
);
const render: typeof rtlRender = ((ui: any, options?: any) =>
  rtlRender(ui, { wrapper: MotionWrapper, ...options })) as typeof rtlRender;

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class {
    disconnect() {}
    observe() {}
    unobserve() {}
  } as any;
}

interface Row {
  account: string;
  mrr: number;
}

const rows: Row[] = [
  { account: 'Northwind Labs', mrr: 12_400 },
  { account: 'Kestrel Robotics', mrr: 6850 },
  { account: 'Helix Health', mrr: 9800 },
  { account: 'Lumen Studio', mrr: 1240 },
  { account: 'Orbit Freight', mrr: 4300 },
  { account: 'Kestrel AI', mrr: 890 },
];

const columns = [
  { dataIndex: 'account', key: 'account', title: 'Account' },
  { align: 'right' as const, dataIndex: 'mrr', key: 'mrr', title: 'MRR' },
];

describe('Table title bar, search, compact pager and empty icon', () => {
  afterEach(cleanup);

  it('keeps the title inside the table by default', () => {
    const { container } = render(
      <Table<Row> columns={columns} dataSource={rows} rowKey="account" title={() => 'Accounts'} />,
    );
    expect(container.querySelector('.lobe-table-title')?.textContent).toBe('Accounts');
    expect(container.querySelector('.lobe-table__title-bar')).toBeNull();
    expect(screen.queryByText('6 rows')).toBeNull();
  });

  it('moves the title into the title bar with the row count when titleBar is set', () => {
    const { container } = render(
      <Table<Row>
        titleBar
        columns={columns}
        dataSource={rows}
        rowKey="account"
        title={() => 'Accounts'}
      />,
    );
    const bar = container.querySelector('.lobe-table__title-bar');
    expect(bar?.textContent).toContain('Accounts');
    expect(bar?.textContent).toContain('6 rows');
    expect(container.querySelector('.lobe-table-title')).toBeNull();
    expect(container.querySelector('.lobe-table-a2ui')).toBeNull();
  });

  it('filters rows with searchable in any variant', () => {
    const { container } = render(
      <Table<Row>
        searchable
        columns={columns}
        dataSource={rows}
        rowKey="account"
        variant="outlined"
      />,
    );
    expect(container.querySelector('.lobe-table__search')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search rows' }), {
      target: { value: 'kestrel' },
    });
    expect(screen.getByText('Kestrel AI')).toBeTruthy();
    expect(screen.queryByText('Northwind Labs')).toBeNull();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
    expect(screen.getByText('No rows match your search')).toBeTruthy();
    expect(container.querySelector('.lobe-empty')).toBeTruthy();
  });

  it('draws the compact pager and hides it while every row fits', () => {
    const { container } = render(
      <Table<Row>
        columns={columns}
        dataSource={rows}
        pagination={{ pageSize: 4 }}
        paginationVariant="compact"
        rowKey="account"
      />,
    );
    expect(container.querySelector('.lobe-table__pager')).toBeTruthy();
    expect(screen.getByText('1-4 of 6')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('5-6 of 6')).toBeTruthy();
    cleanup();
    const fits = render(
      <Table<Row>
        columns={columns}
        dataSource={rows}
        pagination={{ pageSize: 10 }}
        paginationVariant="compact"
        rowKey="account"
      />,
    );
    expect(fits.container.querySelector('.lobe-table__pager')).toBeNull();
  });

  it('shows the empty message alone when emptyIcon is null', () => {
    const { container } = render(
      <Table<Row> columns={columns} dataSource={[]} emptyIcon={null} rowKey="account" />,
    );
    expect(container.querySelector('.lobe-empty')).toBeNull();
    expect(screen.getByText('No data')).toBeTruthy();
  });
});
