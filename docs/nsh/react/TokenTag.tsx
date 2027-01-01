import { Flexbox, Slider } from '@lobehub/ui';
import { TokenTag } from '@lobehub/ui/chat';
import { useState } from 'react';

export function Example() {
  const [used, setUsed] = useState(2048);
  return (
    <Flexbox gap={16}>
      <TokenTag showInfo maxValue={4096} value={used} />
      <Slider label="Tokens used" max={4096} step={128} value={used} onChange={setUsed} />
    </Flexbox>
  );
}
