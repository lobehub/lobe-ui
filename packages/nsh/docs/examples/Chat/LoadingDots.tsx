import { Avatar, Block, Flexbox } from 'lobe-ui';
import { LoadingDots } from 'lobe-ui/chat';

/** Show a waiting indicator while a response starts streaming. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={14}>
      <Avatar title="Lobe" />
      <Block padding={14}>
        <LoadingDots size={6} />
      </Block>
    </Flexbox>
  );
}
