import { Flexbox, Text } from 'lobe-ui';
import { ChatActionsBar } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Route each message action to an application callback by key. */
export function Example() {
  const action = signal('none');
  return (
    <Flexbox align="center" gap={12}>
      <ChatActionsBar onActionClick={(e) => action.set(e.key)} />
      <Text type="secondary">Last action · {action()}</Text>
    </Flexbox>
  );
}
