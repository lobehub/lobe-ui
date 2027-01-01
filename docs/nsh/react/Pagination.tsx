import { Flexbox, Pagination, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  return (
    <Flexbox align="center" gap={16}>
      <Text>
        Results {(page - 1) * size + 1}–{Math.min(page * size, 78)} of 78
      </Text>
      <Pagination
        current={page}
        pageSize={size}
        total={78}
        onChange={(next, count) => {
          setPage(next);
          setSize(count);
        }}
      />
    </Flexbox>
  );
}
