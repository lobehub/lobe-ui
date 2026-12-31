import { Flexbox, Spin, Text } from 'lobe-ui';

/** Indicate ongoing work with a rotating ring that respects reduced motion. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={14}>
      <Spin size={22} />
      <Text type="secondary">Synchronizing files…</Text>
    </Flexbox>
  );
}
