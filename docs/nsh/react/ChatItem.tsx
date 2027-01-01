import { ChatItem } from '@lobehub/ui/chat';

export function Example() {
  return (
    <ChatItem
      showTitle
      avatar={{ title: 'Lobe' }}
      message="Your **weekly digest** is ready."
      variant="bubble"
    />
  );
}
