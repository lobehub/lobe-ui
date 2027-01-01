import { Button, Flexbox, Modal, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState('Draft');
  return (
    <Flexbox align="center" gap={12}>
      <Button variant="primary" onClick={() => setOpen(true)}>
        Publish changes
      </Button>
      <Text type="secondary">{status}</Text>
      <Modal
        okText="Publish"
        open={open}
        title="Publish changes?"
        onCancel={() => setOpen(false)}
        onOk={() => {
          setStatus('Published');
          setOpen(false);
        }}
      >
        <Text>All members will see this revision.</Text>
      </Modal>
    </Flexbox>
  );
}
