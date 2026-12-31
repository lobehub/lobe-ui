import { Button, Flexbox } from 'lobe-ui';
import { EditableMessage } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Edit a Markdown message inline and save or discard the draft. */
export function Example() {
  const message = signal('Hello **Lobe**');
  const editing = signal(false);
  return (
    <Flexbox gap={12}>
      <EditableMessage
        editing={editing()}
        value={message()}
        onChange={message.set}
        onEditingChange={editing.set}
      />
      {!editing() && (
        <Button block onClick={() => editing.set(true)}>
          Edit message
        </Button>
      )}
    </Flexbox>
  );
}
