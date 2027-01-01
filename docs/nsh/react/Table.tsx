import { Table } from '@lobehub/ui';

export function Example() {
  return (
    <Table
      variant="outlined"
      columns={[
        { title: 'Model', dataIndex: 'model' },
        {
          title: 'Tokens',
          dataIndex: 'tokens',
          align: 'right',
          sorter: (a, b) => a.tokens - b.tokens,
        },
      ]}
      dataSource={[
        { model: 'Swift', tokens: 920 },
        { model: 'Reasoning', tokens: 2410 },
        { model: 'Balanced', tokens: 1350 },
      ]}
    />
  );
}
