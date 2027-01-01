import { Flexbox, Switch } from 'lobe-ui';
import { signal } from 'nsh';

/** Turn a setting on or off and update related controls. */
export function Example() {
  const enabled = signal(true);
  return (
    <Flexbox gap={14}>
      <Switch
        checked={enabled()}
        description="Receive updates on this device"
        label="Notifications"
        onChange={enabled.set}
      />
      <Switch defaultChecked disabled={!enabled()} label="Play sound" />
    </Flexbox>
  );
}
