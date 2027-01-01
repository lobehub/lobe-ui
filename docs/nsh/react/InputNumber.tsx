import { Flexbox, InputNumber, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [seats, setSeats] = useState(4);
  return (
    <Flexbox gap={10}>
      <Text strong>Team size</Text>
      <InputNumber defaultValue={4} max={20} min={1} onChange={(n) => setSeats(n ?? 0)} />
      <Text type="secondary">Monthly total · USD {seats * 12}</Text>
    </Flexbox>
  );
}
