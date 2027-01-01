import { Button, Flexbox } from '@lobehub/ui';
import { EditableMessage } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [message, setMessage] = useState('Hello **Lobe**');
  const [editing, setEditing] = useState(false);
  return (
    <Flexbox gap={12}>
      <EditableMessage
        editing={editing}
        value={message}
        onChange={setMessage}
        onEditingChange={setEditing}
      />
      {!editing && (
        <Button block onClick={() => setEditing(true)}>
          Edit message
        </Button>
      )}
    </Flexbox>
  );
}
