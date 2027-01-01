import { EditableMessageList, type LLMMessage } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [messages, setMessages] = useState<LLMMessage[]>([
    { role: 'user', content: 'Write a release note.' },
  ]);
  return <EditableMessageList dataSources={messages} onChange={setMessages} />;
}
