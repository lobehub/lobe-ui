import { Button, Checkbox, Flexbox, Text } from 'lobe-ui';
import { ChatActionsBar, ChatSendButton, EditableMessageList, type LLMMessage } from 'lobe-ui/chat';
import { mount, signal } from 'nsh';

function Behavior() {
  const messages = signal<LLMMessage[]>([]);
  const busy = signal(true);
  const calls = signal(0);
  const action = signal('');
  return (
    <Flexbox gap={12} padding={20}>
      <Button loading={busy()} onClick={() => calls.update((n) => n + 1)}>
        Publish
      </Button>
      <ChatSendButton
        loading={busy()}
        onSend={() => calls.update((n) => n + 1)}
        onStop={() => busy.set(false)}
      />
      <Checkbox checked={false} onChange={(next) => action.set('Requested ' + next)}>
        Controlled
      </Checkbox>
      <ChatActionsBar
        text={{ delete: 'Remove reply' }}
        onActionClick={(event) => action.set(event.key)}
      />
      <Text>Calls {calls()}</Text>
      <Text>{action()}</Text>
      <EditableMessageList dataSources={messages()} onChange={messages.set} />
      <Text>
        {messages()
          .map((m) => m.role)
          .join(', ')}
      </Text>
    </Flexbox>
  );
}
mount(Behavior);
