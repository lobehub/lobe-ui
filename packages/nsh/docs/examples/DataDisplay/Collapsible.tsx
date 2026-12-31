import { Collapsible, Flexbox, Slider, Switch } from 'lobe-ui';
import { signal } from 'nsh';

/** Show or hide a section with an external control. */
export function Example() {
  const open = signal(true);
  return (
    <Flexbox gap={14}>
      <Switch checked={open()} label="Advanced settings" onChange={open.set} />
      <Collapsible open={open()}>
        <Slider defaultValue={0.7} label="Temperature" max={2} min={0} step={0.1} />
      </Collapsible>
    </Flexbox>
  );
}
