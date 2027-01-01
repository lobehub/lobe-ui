import { Block, Flexbox, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox gap={12}>
      <Block padding={16} variant="outlined">
        <Text strong>Workspace</Text>
        <Text type="secondary">Shared with 5 members</Text>
      </Block>
      <Block padding={16} variant="filled">
        <Text>Personal projects</Text>
      </Block>
    </Flexbox>
  );
}
