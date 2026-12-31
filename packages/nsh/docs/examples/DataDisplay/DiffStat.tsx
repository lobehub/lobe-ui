import { DiffStat, Flexbox, Text } from 'lobe-ui';

/** Summarize added and removed lines alongside a file name. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={24}>
      <Text>App.tsx</Text>
      <DiffStat additions={24} deletions={8} />
    </Flexbox>
  );
}
