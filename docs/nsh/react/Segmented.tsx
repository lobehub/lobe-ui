import { Flexbox, Segmented, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [page, setPage] = useState('Activity');
  return (
    <Flexbox gap={14}>
      <Segmented
        block
        options={['Overview', 'Activity', 'Members']}
        value={page}
        onChange={setPage}
      />
      <Text type="secondary">Current view · {page}</Text>
    </Flexbox>
  );
}
