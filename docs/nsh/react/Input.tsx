import { Flexbox, Input, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [name, setName] = useState('Lobe UI');
  return (
    <Flexbox gap={8}>
      <Input
        label="Project name"
        maxLength={32}
        placeholder="New project"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <Text type="secondary">{name.length} / 32</Text>
    </Flexbox>
  );
}
