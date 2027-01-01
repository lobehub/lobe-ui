import { DiffStat, Flexbox, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox horizontal align="center" gap={24}>
      <Text>App.tsx</Text>
      <DiffStat additions={24} deletions={8} />
    </Flexbox>
  );
}
