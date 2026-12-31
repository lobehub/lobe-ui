import { Flexbox, Segmented, Tag } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [axis, setAxis] = useState('Row');
  return (
    <Flexbox gap={14}>
      <Segmented options={['Row', 'Column']} value={axis} onChange={setAxis} />
      <Flexbox gap={10} horizontal={axis === 'Row'}>
        <Tag color="info">Design</Tag>
        <Tag color="success">Build</Tag>
        <Tag color="warning">Review</Tag>
      </Flexbox>
    </Flexbox>
  );
}
