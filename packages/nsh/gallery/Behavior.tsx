import { Button, Checkbox, Flexbox, Text } from 'lobe-ui';
import {
  ChatActionsBar,
  ChatSendButton,
  EditableMessageList,
  type LLMMessage,
  MessageModal,
} from 'lobe-ui/chat';
import { host, mount, signal } from 'nsh';

function Behavior() {
  const messages = signal<LLMMessage[]>([]);
  const busy = signal(true);
  const calls = signal(0);
  const action = signal('');
  const reply = signal('Original');
  const editing = signal(false);
  host.on<string>('reply.value', reply.set);
  host.on<boolean>('reply.edit', editing.set);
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
      <Text>{reply()}</Text>
      <MessageModal
        editing={editing()}
        inputTestID="reply"
        open={editing()}
        value={reply()}
        onChange={reply.set}
        onEditingChange={editing.set}
      />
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
