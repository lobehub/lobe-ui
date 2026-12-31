import { Button, Flexbox, Text } from '@lobehub/ui';
import { MessageInput } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [saved, setSaved] = useState('Draft reply');
  const [editing, setEditing] = useState(true);
  return (
    <Flexbox gap={12}>
      <Text>Saved · {saved}</Text>
      {editing ? (
        <MessageInput
          defaultValue={saved}
          onCancel={() => setEditing(false)}
          onConfirm={(v) => {
            setSaved(v);
            setEditing(false);
          }}
        />
      ) : (
        <Button onClick={() => setEditing(true)}>Edit again</Button>
      )}
    </Flexbox>
  );
}
