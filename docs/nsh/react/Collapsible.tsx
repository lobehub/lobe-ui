import { Collapsible, Flexbox, Slider, Switch } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [open, setOpen] = useState(true);
  return (
    <Flexbox gap={14}>
      <Switch checked={open} label="Advanced settings" onChange={setOpen} />
      <Collapsible open={open}>
        <Slider defaultValue={0.7} label="Temperature" max={2} min={0} step={0.1} />
      </Collapsible>
    </Flexbox>
  );
}
