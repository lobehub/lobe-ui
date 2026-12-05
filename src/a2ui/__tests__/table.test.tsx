import { cleanup, fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';

import { A2uiScope } from '@/a2ui';
import ConfigProvider from '@/ConfigProvider';
import Table from '@/Table';

const Wrapper = ({ children }: { children: ReactNode }) => (
  <ConfigProvider motion={motion}>
    <A2uiScope>{children}</A2uiScope>
  </ConfigProvider>
);
const render: typeof rtlRender = ((ui: any, options?: any) =>
  rtlRender(ui, { wrapper: Wrapper, ...options })) as typeof rtlRender;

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

const renderA2ui = (props: Record<string, unknown> = {}) =>
  render(
    <Table<Row>
      searchable
      columns={columns}
      dataSource={rows}
      pagination={{ pageSize: 4 }}
      rowKey="account"
      title={() => 'Top accounts'}
      {...props}
    />,
  );

describe('Table inside A2uiScope', () => {
  afterEach(cleanup);

  it('renders the card title bar with title, row count and search box', () => {
    const { container } = renderA2ui();
    expect(container.querySelector('.lobe-table.lobe-table-a2ui')).toBeTruthy();
    expect(container.querySelector('.lobe-table__title-bar')).toBeTruthy();
    expect(container.querySelector('.lobe-table-title')).toBeNull();
    expect(screen.getByText('Top accounts')).toBeTruthy();
    expect(screen.getByText('6 rows')).toBeTruthy();
    expect(screen.getByRole('searchbox', { name: 'Search rows' })).toBeTruthy();
  });

  it('keeps the title bar without searchable and scrolls wide tables inside the card', () => {
    const { container } = renderA2ui({ searchable: false });
    expect(screen.getByText('6 rows')).toBeTruthy();
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(container.querySelector('.lobe-table-scroll-horizontal')).toBeTruthy();
  });

  it('pages with the compact pager', () => {
    renderA2ui();
    expect(screen.getByText('1-4 of 6')).toBeTruthy();
    expect(screen.getByText('1 / 2')).toBeTruthy();
    expect(
      (screen.getByRole('button', { name: 'Previous page' }) as HTMLButtonElement).disabled,
    ).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('5-6 of 6')).toBeTruthy();
    expect(screen.getByText('Kestrel AI')).toBeTruthy();
  });

  it('filters rows from the search box, keeps the total count and shows a text-only empty state', () => {
    const { container } = renderA2ui();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'kestrel' } });
    expect(screen.getByText('Kestrel Robotics')).toBeTruthy();
    expect(screen.getByText('Kestrel AI')).toBeTruthy();
    expect(screen.queryByText('Northwind Labs')).toBeNull();
    expect(screen.getByText('6 rows')).toBeTruthy();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'zzz' } });
    expect(screen.getByText('No rows match your search')).toBeTruthy();
    expect(container.querySelector('.lobe-empty')).toBeNull();
  });

  it('lets explicit props win over the skin defaults', () => {
    const { container } = renderA2ui({ paginationVariant: 'default', titleBar: false });
    expect(screen.queryByText('1-4 of 6')).toBeNull();
    expect(container.querySelector('.lobe-table-a2ui')).toBeTruthy();
  });
});
