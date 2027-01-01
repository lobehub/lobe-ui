import { Button, Flexbox, Text } from 'lobe-ui';
import { MessageModal } from 'lobe-ui/chat';
import { signal, type ViewRef } from 'nsh';

/** Read and edit a long message inside a dialog. */
export function Example() {
  const open = signal(false);
  const trigger = signal<ViewRef | null>(null);
  const text = signal('Welcome to the docs.');
  return (
    <Flexbox gap={12}>
      <Text>{text()}</Text>
      <Button block ref={trigger.set} onClick={() => open.set(true)}>
        View reply
      </Button>
      <MessageModal
        open={open()}
        returnFocus={trigger()}
        text={{ title: 'Reply' }}
        value={text()}
        onChange={text.set}
        onOpenChange={open.set}
      />
    </Flexbox>
  );
}
