import { Flexbox, Text } from 'lobe-ui';
import { ChatInputAreaInner } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Handle submission from the keyboard while keeping the draft controlled. */
export function Example() {
  const draft = signal('');
  const sent = signal('none');
  return (
    <Flexbox gap={10}>
      <ChatInputAreaInner
        placeholder="Type and press Enter"
        value={draft()}
        onInput={draft.set}
        onSend={() => {
          sent.set(draft());
          draft.set('');
        }}
      />
      <Text type="secondary">Last draft · {sent()}</Text>
    </Flexbox>
  );
}
