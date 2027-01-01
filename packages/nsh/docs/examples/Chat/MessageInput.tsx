import { Button, Flexbox, Text } from 'lobe-ui';
import { MessageInput } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Confirm a draft to keep it or cancel without changing the saved text. */
export function Example() {
  const saved = signal('Draft reply');
  const editing = signal(true);
  return (
    <Flexbox gap={12}>
      <Text>Saved · {saved()}</Text>
      {editing() ? (
        <MessageInput
          defaultValue={saved()}
          onCancel={() => editing.set(false)}
          onConfirm={(v) => {
            saved.set(v);
            editing.set(false);
          }}
        />
      ) : (
        <Button onClick={() => editing.set(true)}>Edit again</Button>
      )}
    </Flexbox>
  );
}
