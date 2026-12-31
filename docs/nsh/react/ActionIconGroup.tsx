import { ActionIconGroup, Flexbox, Text } from '@lobehub/ui';
import { Redo2, Undo2 } from 'lucide-react';
import { useState } from 'react';

export function Example() {
  const [action, setAction] = useState('Pick an action');
  return (
    <Flexbox align="center" gap={10}>
      <ActionIconGroup
        items={[
          { key: 'undo', label: 'Undo', icon: Undo2 },
          { key: 'redo', label: 'Redo', icon: Redo2 },
        ]}
        onActionClick={(e) => setAction(e.key)}
      />
      <Text type="secondary">{action}</Text>
    </Flexbox>
  );
}
