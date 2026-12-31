import { Flexbox, InputNumber, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Adjust a numeric value within a minimum and maximum. */
export function Example() {
  const seats = signal(4);
  return (
    <Flexbox gap={10}>
      <Text strong>Team size</Text>
      <InputNumber defaultValue={4} max={20} min={1} onChange={(n) => seats.set(n ?? 0)} />
      <Text type="secondary">Monthly total · USD {seats() * 12}</Text>
    </Flexbox>
  );
}
