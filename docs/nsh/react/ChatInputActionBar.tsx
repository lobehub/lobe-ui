import { Checkbox } from '@lobehub/ui';
import { ChatInputActionBar, ChatSendButton } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [busy, setBusy] = useState(false);
  return (
    <ChatInputActionBar
      leftAddons={<Checkbox defaultChecked>Use context</Checkbox>}
      rightAddons={
        <ChatSendButton loading={busy} onSend={() => setBusy(true)} onStop={() => setBusy(false)} />
      }
    />
  );
}
