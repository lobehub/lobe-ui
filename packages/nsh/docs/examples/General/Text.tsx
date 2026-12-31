import { Flexbox, Text } from 'lobe-ui';

/** Set a type hierarchy with weight, size and semantic colors. */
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
