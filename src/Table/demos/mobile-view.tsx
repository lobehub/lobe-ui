import { Button, Table, type TableColumnsType, Tag, toast } from '@lobehub/ui';

interface Route {
  calls: number;
  createdAt: string;
  id: string;
  model: string;
  owner: string;
  provider: string;
  spend: number;
  status: 'Error' | 'Offline' | 'Online' | 'Running';
}

const PROVIDERS = ['OpenAI', 'Anthropic', 'Google', 'DeepSeek', 'Qwen'];
const OWNERS = ['Ada', 'Bob', 'Cleo', 'Dan', 'Eve', 'Finn'];
const STATUSES = ['Online', 'Running', 'Error', 'Offline'] as const;
const STATUS_COLOR = {
  Error: 'error',
  Offline: undefined,
  Online: 'success',
  Running: 'info',
} as const;

const data: Route[] = Array.from({ length: 86 }, (_, index) => ({
  calls: ((index * 7919) % 60_000) + 1000,
  createdAt: `2026-${String((index % 9) + 1).padStart(2, '0')}-${String((index % 27) + 1).padStart(2, '0')}`,
  id: String(index + 1),
  model: `${PROVIDERS[index % 5].toLowerCase()}-model-${String(index + 1).padStart(2, '0')}`,
  owner: OWNERS[index % 6],
  provider: PROVIDERS[index % 5],
  spend: (((index * 3571) % 30_000) + 500) / 100,
  status: STATUSES[(index * 3) % 4],
}));

const toFilters = (values: readonly string[]) => values.map((value) => ({ text: value, value }));

const columns: TableColumnsType<Route> = [
  { dataIndex: 'model', title: 'Model' },
  {
    dataIndex: 'status',
    filters: toFilters(STATUSES),
    onFilter: (value, record) => record.status === value,
    render: (status: Route['status']) => (
      <Tag color={STATUS_COLOR[status]} size="small">
        {status}
      </Tag>
    ),
    title: 'Status',
  },
  {
    dataIndex: 'provider',
    filters: toFilters(PROVIDERS),
    onFilter: (value, record) => record.provider === value,
    title: 'Provider',
  },
  {
    dataIndex: 'owner',
    filterSearch: true,
    filters: toFilters(OWNERS),
    onFilter: (value, record) => record.owner === value,
    title: 'Owner',
  },
  {
    align: 'right',
    dataIndex: 'spend',
    defaultSortOrder: 'descend',
    render: (spend: number) => `$${spend.toFixed(2)}`,
    sorter: (a, b) => a.spend - b.spend,
    title: 'Spend',
  },
  {
    align: 'right',
    dataIndex: 'calls',
    render: (calls: number) => calls.toLocaleString('en-US'),
    sorter: (a, b) => a.calls - b.calls,
    title: 'Calls',
  },
  {
    dataIndex: 'createdAt',
    listSlot: false,
    sorter: (a, b) => a.createdAt.localeCompare(b.createdAt),
    title: 'Created',
  },
  {
    key: 'actions',
    listSlot: 'actions',
    render: (_, record) => (
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => toast.success(`Edit ${record.model}`)}>Edit</Button>
        <Button danger onClick={() => toast.error(`Delete ${record.model}`)}>
          Delete
        </Button>
      </div>
    ),
    title: 'Actions',
  },
];

export default () => (
  <Table<Route>
    columns={columns}
    dataSource={data}
    mobileView="auto"
    rowKey="id"
    rowSelection={{}}
    style={{ width: '100%' }}
  />
);
