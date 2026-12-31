import { Flexbox, RadioGroup, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Select one delivery schedule and react to the new value. */
export function Example() {
  const frequency = signal('Weekly');
  return (
    <Flexbox gap={16}>
      <RadioGroup
        options={['Daily', 'Weekly', 'Monthly']}
        value={frequency()}
        onChange={frequency.set}
      />
      <Text>{frequency()} digest enabled</Text>
    </Flexbox>
  );
}
