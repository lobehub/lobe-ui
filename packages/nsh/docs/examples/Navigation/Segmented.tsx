import { Flexbox, Segmented, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Choose one of a small set of views without opening a menu. */
export function Example() {
  const page = signal('Activity');
  return (
    <Flexbox gap={14}>
      <Segmented
        block
        options={['Overview', 'Activity', 'Members']}
        value={page()}
        onChange={page.set}
      />
      <Text type="secondary">Current view · {page()}</Text>
    </Flexbox>
  );
}
