import { Flexbox, Text, TextArea } from 'lobe-ui';
import { signal } from 'nsh';

/** Edit a multiline note with a live word count. */
export function Example() {
  const note = signal('A library of native components.');
  return (
    <Flexbox gap={8}>
      <TextArea label="Description" value={note()} onChange={note.set} />
      <Text type="secondary">{note().split(/\s+/).filter(Boolean).length} words</Text>
    </Flexbox>
  );
}
