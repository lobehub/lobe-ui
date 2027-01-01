import { Avatar, Block, Flexbox } from '@lobehub/ui';
import { LoadingDots } from '@lobehub/ui/chat';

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
