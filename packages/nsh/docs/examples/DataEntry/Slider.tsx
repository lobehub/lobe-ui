import { Flexbox, Slider, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Drag the thumb to set a percentage in discrete steps. */
export function Example() {
  const volume = signal(65);
  return (
    <Flexbox gap={14}>
      <Slider label="Volume" step={5} unit="%" value={volume()} onChange={volume.set} />
      <Text type="secondary">{volume() === 0 ? 'Muted' : 'Playing at ' + volume() + '%'}</Text>
    </Flexbox>
  );
}
