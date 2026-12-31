import { Flexbox, Slider } from 'lobe-ui';
import { TokenTag } from 'lobe-ui/chat';
import { signal } from 'nsh';

/** Track remaining tokens and highlight when the context limit is reached. */
export function Example() {
  const used = signal(2048);
  return (
    <Flexbox gap={16}>
      <TokenTag showInfo maxValue={4096} value={used()} />
      <Slider label="Tokens used" max={4096} step={128} value={used()} onChange={used.set} />
    </Flexbox>
  );
}
