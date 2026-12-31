import { Flexbox, Slider, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [volume, setVolume] = useState(65);
  return (
    <Flexbox gap={14}>
      <Slider label="Volume" step={5} unit="%" value={volume} onChange={setVolume} />
      <Text type="secondary">{volume === 0 ? 'Muted' : 'Playing at ' + volume + '%'}</Text>
    </Flexbox>
  );
}
