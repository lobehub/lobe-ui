import { Flexbox, Spin, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox horizontal align="center" gap={14}>
      <Spin size={22} />
      <Text type="secondary">Synchronizing files…</Text>
    </Flexbox>
  );
}
