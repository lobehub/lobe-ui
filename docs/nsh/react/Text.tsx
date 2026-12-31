import { Flexbox, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox gap={8}>
      <Text strong fontSize={24}>
        Release notes
      </Text>
      <Text type="secondary">Version 1.4 · Updated today</Text>
      <Text>Faster startup and improved search.</Text>
      <Text type="success">Ready to install</Text>
    </Flexbox>
  );
}
