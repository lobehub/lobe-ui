import { Flexbox, Text } from '@lobehub/ui';
import { ChatSendButton } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <Flexbox horizontal align="center" gap={14} wrap="wrap">
      <ChatSendButton
        loading={busy}
        style={{ width: 'fit-content' }}
        onSend={() => setBusy(true)}
        onStop={() => setBusy(false)}
      />
      <Text>{busy ? 'Generating…' : 'Ready'}</Text>
    </Flexbox>
  );
}
