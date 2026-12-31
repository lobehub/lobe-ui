import { Flexbox, Text } from '@lobehub/ui';
import { ChatInputArea, ChatSendButton } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState('');
  const send = () => {
    if (!draft.trim()) return;
    setSent(draft);
    setDraft('');
  };
  return (
    <Flexbox gap={14}>
      <Text>{sent || 'No messages yet'}</Text>
      <div style={{ position: 'relative', height: 128 }}>
        <ChatInputArea
          bottomAddons={<ChatSendButton onSend={send} />}
          placeholder="Write a message…"
          value={draft}
          onInput={setDraft}
          onSend={send}
        />
      </div>
    </Flexbox>
  );
}
