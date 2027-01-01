import { Flexbox, Switch } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [enabled, setEnabled] = useState(true);
  return (
    <Flexbox gap={14}>
      <Switch
        checked={enabled}
        description="Receive updates on this device"
        label="Notifications"
        onChange={setEnabled}
      />
      <Switch defaultChecked disabled={!enabled} label="Play sound" />
    </Flexbox>
  );
}
