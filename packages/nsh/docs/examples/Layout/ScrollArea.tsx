import { Block, ScrollArea, Text } from 'lobe-ui';

/** Scroll a long collection inside a fixed-height viewport. */
export function Example() {
  return (
    <Block height={160} variant="outlined">
      <ScrollArea contentStyle={{ padding: 14, gap: 12 }}>
        <Each key={(i) => i} of={Array.from({ length: 24 }, (_, i) => i + 1)}>
          {(i) => <Text>Chapter {i()}</Text>}
        </Each>
      </ScrollArea>
    </Block>
  );
}
