import { Avatar, Badge } from '@lobehub/ui';
import { ChatHeader, ChatHeaderTitle } from '@lobehub/ui/chat';

export function Example() {
  return (
    <ChatHeader
      left={<Avatar title="Lobe" />}
      right={<Badge status="success" text="Online" />}
      style={{ position: 'relative' }}
    >
      <ChatHeaderTitle desc="Writing assistant" title="Lobe" />
    </ChatHeader>
  );
}
