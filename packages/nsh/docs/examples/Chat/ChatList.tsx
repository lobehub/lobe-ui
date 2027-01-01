import { ChatList } from 'lobe-ui/chat';

/** Arrange user and assistant messages on opposite sides of a conversation. */
export function Example() {
  return (
    <ChatList
      showTitle
      variant="bubble"
      data={[
        {
          id: '1',
          createAt: 1,
          role: 'user',
          meta: { title: 'You' },
          content: 'What are we building?',
        },
        {
          id: '2',
          createAt: 1,
          role: 'assistant',
          meta: { title: 'Lobe' },
          content: 'A **native** component library.',
        },
      ]}
    />
  );
}
