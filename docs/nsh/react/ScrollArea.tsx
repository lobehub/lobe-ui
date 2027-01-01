import { Block, Flexbox, ScrollArea, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Block height={160} variant="outlined">
      <ScrollArea style={{ height: '100%' }}>
        <Flexbox gap={12} padding={14}>
          {Array.from({ length: 24 }, (_, i) => (
            <Text key={i}>Chapter {i + 1}</Text>
          ))}
        </Flexbox>
      </ScrollArea>
    </Block>
  );
}
