import { Flexbox, Text } from '@lobehub/ui';
import { ChatInputAreaInner } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('none');
  return (
    <Flexbox gap={10}>
      <ChatInputAreaInner
        placeholder="Type and press Enter"
        value={draft}
        onInput={setDraft}
        onSend={() => {
          setSent(draft);
          setDraft('');
        }}
      />
      <Text type="secondary">Last draft · {sent}</Text>
    </Flexbox>
  );
}
