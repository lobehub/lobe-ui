import { Button, Flexbox, Modal, Text } from 'lobe-ui';
import { signal, type ViewRef } from 'nsh';

/** Ask for confirmation and handle cancel and confirm separately. */
export function Example() {
  const open = signal(false);
  const trigger = signal<ViewRef | null>(null);
  const status = signal('Draft');
  return (
    <Flexbox align="center" gap={12}>
      <Button ref={trigger.set} variant="primary" onClick={() => open.set(true)}>
        Publish changes
      </Button>
      <Text type="secondary">{status()}</Text>
      <Modal
        okText="Publish"
        open={open()}
        returnFocus={trigger()}
        title="Publish changes?"
        onCancel={() => open.set(false)}
        onOk={() => {
          status.set('Published');
          open.set(false);
        }}
      >
        <Text>All members will see this revision.</Text>
      </Modal>
    </Flexbox>
  );
}
