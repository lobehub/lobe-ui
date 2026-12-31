import { Flexbox, RadioGroup, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [frequency, setFrequency] = useState('Weekly');
  return (
    <Flexbox gap={16}>
      <RadioGroup
        options={['Daily', 'Weekly', 'Monthly']}
        value={frequency}
        onChange={setFrequency}
      />
      <Text>{frequency} digest enabled</Text>
    </Flexbox>
  );
}
