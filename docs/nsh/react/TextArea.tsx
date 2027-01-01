import { Flexbox, Text, TextArea } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [note, setNote] = useState('A library of native components.');
  return (
    <Flexbox gap={8}>
      <TextArea label="Description" value={note} onChange={(e) => setNote(e.target.value)} />
      <Text type="secondary">{note.split(/\s+/).filter(Boolean).length} words</Text>
    </Flexbox>
  );
}
