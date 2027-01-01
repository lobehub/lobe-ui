import { ActionIconGroup, Flexbox, Text } from 'lobe-ui';
import { Redo2, Undo2 } from 'lobe-ui/lucide';
import { signal } from 'nsh';

/** Combine related icon actions and handle their keys in one callback. */
export function Example() {
  const action = signal('Pick an action');
  return (
    <Flexbox align="center" gap={10}>
      <ActionIconGroup
        items={[
          { key: 'undo', label: 'Undo', icon: Undo2 },
          { key: 'redo', label: 'Redo', icon: Redo2 },
        ]}
        onActionClick={(e) => action.set(e.key)}
      />
      <Text type="secondary">{action()}</Text>
    </Flexbox>
  );
}
