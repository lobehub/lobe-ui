import { Button, Flexbox, Text } from '@lobehub/ui';
import { MessageModal } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('Welcome to the docs.');
  return (
    <Flexbox gap={12}>
      <Text>{text}</Text>
      <Button block onClick={() => setOpen(true)}>
        View reply
      </Button>
      <MessageModal
        open={open}
        text={{ title: 'Reply' }}
        value={text}
        onChange={setText}
        onOpenChange={setOpen}
      />
    </Flexbox>
  );
}
