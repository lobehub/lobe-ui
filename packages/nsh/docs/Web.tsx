import { Flexbox, getToken, setSyntaxHighlighter, Text } from 'lobe-ui';
import { host, mount, signal, windowSize } from 'nsh';

import { pages } from './catalog';
import { PreviewContent } from './PreviewContent';

function Preview() {
  type Slot = { left: number; top: number; width: number; height: number };
  const height = signal(0);
  const slot = signal<Slot | null>(null);
  host.on<Slot | null>('preview.slot', slot.set);
  const name = signal<string | null>(null);
  host.call('preview.component').then(
    async (value) => {
      const component = String(value);
      if (['CodeEditor', 'CodeDiff', 'PatchDiff', 'Markdown'].includes(component)) {
        const engine = await import('./.nsh/highlight.js').catch(() => null);
        if (engine) setSyntaxHighlighter(engine.highlight);
      }
      name.set(component);
    },
    () => name.set(''),
  );
  return () => {
    if (name() === null) return null;
    const Demo = pages.find((page) => page.name === name())?.Demo;
    if (!Demo) return <Text>Unknown component</Text>;
    return (
      <Flexbox flex={1}>
        <Flexbox
          align="center"
          style={[
            {
              backgroundColor: slot() ? 'transparent' : getToken().container,
              // Center the measured box before device pixel rounding.
              // Odd heights can start at a half CSS pixel on Retina.
              paddingTop: height()
                ? Math.max(0, ((slot()?.height ?? windowSize().height) - height()) / 2)
                : 0,
            },
            slot() ? { position: 'absolute', ...slot(), overflow: 'hidden' } : { flex: 1 },
          ]}
        >
          <PreviewContent
            width={slot()?.width ?? windowSize().width}
            onHeight={(next) => {
              height.set(next);
              host.post('preview.resize', next);
            }}
          >
            <Demo />
          </PreviewContent>
        </Flexbox>
      </Flexbox>
    );
  };
}
mount(Preview);
