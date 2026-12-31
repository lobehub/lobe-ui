import { Flexbox, Text } from '@lobehub/ui';
import { ChatActionsBar } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [action, setAction] = useState('none');
  return (
    <Flexbox align="center" gap={12}>
      <ChatActionsBar onActionClick={(e) => setAction(e.key)} />
      <Text type="secondary">Last action · {action}</Text>
    </Flexbox>
  );
}
