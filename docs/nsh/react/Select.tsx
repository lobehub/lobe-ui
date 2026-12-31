import { Flexbox, Select, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [model, setModel] = useState('Balanced');
  return (
    <Flexbox gap={10}>
      <Text strong>Default model</Text>
      <Select
        options={['Swift', 'Balanced', 'Reasoning'].map((value) => ({ value, label: value }))}
        value={model}
        onChange={(v) => setModel(v ?? 'Balanced')}
      />
      <Text type="secondary">Selected · {model}</Text>
    </Flexbox>
  );
}
