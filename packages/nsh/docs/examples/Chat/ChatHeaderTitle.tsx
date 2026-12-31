import { Tag } from 'lobe-ui';
import { ChatHeaderTitle } from 'lobe-ui/chat';

/** Give a conversation a title, subtitle and optional tag. */
export function Example() {
  return (
    <ChatHeaderTitle
      desc="A weekend in Kyoto"
      tag={<Tag color="info">Shared</Tag>}
      title="Travel planner"
    />
  );
}
