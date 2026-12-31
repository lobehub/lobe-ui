import { Tag } from '@lobehub/ui';
import { ChatHeaderTitle } from '@lobehub/ui/chat';

export function Example() {
  return (
    <ChatHeaderTitle
      desc="A weekend in Kyoto"
      tag={<Tag color="info">Shared</Tag>}
      title="Travel planner"
    />
  );
}
