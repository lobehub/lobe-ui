import { ChatItem } from 'lobe-ui/chat';

/** Display one message with sender details and Markdown formatting. */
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
