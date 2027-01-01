import { Flexbox, getToken } from 'lobe-ui';
import { host, Keyboard, mount, signal, windowSize } from 'nsh';

import { pages } from './catalog';
import { PreviewContent } from './PreviewContent';

// A single GPUI window can visit the entire catalog without loading the web host.
function Preview() {
  const name = signal(String(host.params.component ?? ''));
  const centered = signal(false);
  host.on<string>('preview.component', name.set);
  host.on<boolean>('preview.center', centered.set);
  host.on('preview.blur', () => Keyboard.dismiss());
  return () => {
    const Demo = pages.find((page) => page.name === name())?.Demo;
    if (!Demo) return null;
    return (
      <Flexbox
        align="center"
        flex={1}
        justify={centered() ? 'center' : 'flex-start'}
        style={{ backgroundColor: getToken().container }}
      >
        <PreviewContent width={windowSize().width}>
          <Demo />
        </PreviewContent>
      </Flexbox>
    );
  };
}

mount(Preview);
