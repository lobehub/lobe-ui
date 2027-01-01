import { EditableMessageList, type LLMMessage } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Build an editable prompt by adding and removing conversation turns. */
export function Example() {
  const messages = signal<LLMMessage[]>([{ role: 'user', content: 'Write a release note.' }]);
  return <EditableMessageList dataSources={messages()} onChange={messages.set} />;
}
