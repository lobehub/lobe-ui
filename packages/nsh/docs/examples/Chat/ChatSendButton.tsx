import { Flexbox, Text } from 'lobe-ui';
import { ChatSendButton } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Switch between sending a prompt and stopping a running response. */
export function Example() {
  const busy = signal(false);
  return (
    <Flexbox horizontal align="center" gap={14} wrap="wrap">
      <ChatSendButton
        loading={busy()}
        onSend={() => busy.set(true)}
        onStop={() => busy.set(false)}
      />
      <Text>{busy() ? 'Generating…' : 'Ready'}</Text>
    </Flexbox>
  );
}
