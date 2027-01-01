import { Checkbox } from 'lobe-ui';
import { ChatInputActionBar, ChatSendButton } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Place composer tools on the left and send controls on the right. */
export function Example() {
  const busy = signal(false);
  return (
    <ChatInputActionBar
      leftAddons={<Checkbox defaultChecked>Use context</Checkbox>}
      rightAddons={
        <ChatSendButton
          loading={busy()}
          onSend={() => busy.set(true)}
          onStop={() => busy.set(false)}
        />
      }
    />
  );
}
