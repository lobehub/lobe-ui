import { Block, Flexbox, ScrollArea, Text } from 'lobe-ui';
import { BackBottom } from 'lobe-ui/chat';
import { type ScrollEvent, type ScrollRef, signal } from 'nsh';

/** Jump to the newest item when a conversation is scrolled away from the end. */
export function Example() {
  const target = signal<ScrollRef | null>(null);
  const scroll = signal<ScrollEvent>({
    offset: { x: 0, y: 0 },
    size: { width: 0, height: 148 },
    contentSize: { width: 0, height: 576 },
    zoomScale: 1,
  });
  return (
    <Flexbox gap={10}>
      <Block height={148} variant="borderless">
        <ScrollArea contentOffset={{ y: 1 }} ref={(view) => target.set(view)} onScroll={scroll.set}>
          <Each key={(n) => n} of={Array.from({ length: 24 }, (_, i) => i + 1)}>
            {(n) => <Text lineHeight={24}>Message {n()}</Text>}
          </Each>
        </ScrollArea>
      </Block>
      {target() && <BackBottom scroll={scroll()} target={target()!} visibilityHeight={20} />}
    </Flexbox>
  );
}
