import { Block, Center, Tag } from 'lobe-ui';

/** Center content on both axes inside a fixed region. */
export function Example() {
  return (
    <Block height={130}>
      <Center flex={1}>
        <Tag color="info">Centered</Tag>
      </Center>
    </Block>
  );
}
