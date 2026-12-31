import { Avatar, Badge } from 'lobe-ui';
import { ChatHeader, ChatHeaderTitle } from 'lobe-ui/chat';

/** Combine an avatar, title and status in a conversation header. */
export function Example() {
  return (
    <ChatHeader left={<Avatar title="Lobe" />} right={<Badge status="success" text="Online" />}>
      <ChatHeaderTitle desc="Writing assistant" title="Lobe" />
    </ChatHeader>
  );
}
