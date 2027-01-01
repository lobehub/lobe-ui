import { Flexbox, Input, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Read a single line of text with a label and a live character count. */
export function Example() {
  const name = signal('Lobe UI');
  return (
    <Flexbox gap={8}>
      <Input
        label="Project name"
        maxLength={32}
        placeholder="New project"
        value={name()}
        onChange={name.set}
      />
      <Text type="secondary">{name().length} / 32</Text>
    </Flexbox>
  );
}
