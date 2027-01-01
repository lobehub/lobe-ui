import { Flexbox, Rate, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Capture a rating and respond to changes with contextual feedback. */
export function Example() {
  const rating = signal(4);
  return (
    <Flexbox align="center" gap={12}>
      <Rate size={26} value={rating()} onChange={rating.set} />
      <Text>{rating() >= 4 ? 'Thanks for your support!' : 'What could we improve?'}</Text>
    </Flexbox>
  );
}
