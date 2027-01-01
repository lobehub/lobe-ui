import { ChatList } from '@lobehub/ui/chat';

export function Example() {
  return (
    <ChatList
      showTitle
      renderMessages={{ default: ({ editableContent }) => <div>{editableContent}</div> }}
      variant="bubble"
      data={[
        {
          id: '1',
          createAt: 1,
          updateAt: 1,
          role: 'user',
          meta: { title: 'You' },
          content: 'What are we building?',
        },
        {
          id: '2',
          createAt: 2,
          updateAt: 2,
          role: 'assistant',
          meta: { title: 'Lobe' },
          content: 'A **native** component library.',
        },
      ]}
    />
  );
}
