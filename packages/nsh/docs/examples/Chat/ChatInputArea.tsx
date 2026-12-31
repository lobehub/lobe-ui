import { Flexbox, Text } from 'lobe-ui';
import { ChatInputArea } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Compose and send a local message. The draft clears after submission. */
export function Example() {
  const draft = signal('');
  const sent = signal('');
  return (
    <Flexbox gap={14}>
      <Text>{sent() || 'No messages yet'}</Text>
      <ChatInputArea
        placeholder="Write a message…"
        value={draft()}
        onInput={draft.set}
        onSend={() => {
          if (!draft().trim()) return;
          sent.set(draft());
          draft.set('');
        }}
      />
    </Flexbox>
  );
}
