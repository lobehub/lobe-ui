import { ConfigProvider } from '@lobehub/ui';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';

import { stubMatchMedia } from '@/FormKit/test-utils';

import { NshPreview, PreviewSource } from '../docs/nsh/Preview';
import { Example as ButtonExample } from '../docs/nsh/react/Button';

stubMatchMedia();

const preview = () => screen.getByTitle<HTMLIFrameElement>('Button NSH preview');
function report(source: Window, height: number, origin = location.origin) {
  act(() => {
    window.dispatchEvent(
      new MessageEvent('message', { data: { height, type: 'nsh:height' }, origin, source }),
    );
  });
}

afterEach(cleanup);
test('only the mounted example can resize the preview, including after a reset', () => {
  render(
    <ConfigProvider motion={motion}>
      <NshPreview name="Button" react={ButtonExample} />
    </ConfigProvider>,
  );
  const initial = preview();
  const previous = initial.contentWindow!;
  const container = initial.parentElement!;
  const start = container.style.height;
  report(previous, 370, 'https://other.example');
  report(window, 400);
  report(previous, Number.NaN);
  expect(container.style.height).toBe(start);
  report(previous, 450);
  expect(container.style.height).toBe('450px');
  fireEvent.click(screen.getByRole('button', { name: 'Reset preview' }));
  const next = preview();
  expect(next).not.toBe(initial);
  expect(next.src).toBe(initial.src);
  report(previous, 480);
  expect(next.parentElement!.style.height).toBe(start);
  report(next.contentWindow!, 390);
  expect(next.parentElement!.style.height).toBe('390px');
});

test('switching renderers keeps independent state and shows the corresponding source', async () => {
  render(
    <ConfigProvider motion={motion}>
      <NshPreview name="Button" react={ButtonExample}>
        <PreviewSource renderer="NSH">Native code</PreviewSource>
        <PreviewSource renderer="React">React code</PreviewSource>
      </NshPreview>
    </ConfigProvider>,
  );
  const native = preview();
  const choose = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  expect(screen.getByText('Native code')).toBeDefined();
  expect(screen.queryByText('React code')).toBeNull();

  choose('React');
  expect(screen.getByText('React code')).toBeDefined();
  expect(screen.queryByText('Native code')).toBeNull();
  choose('Add item');
  expect(screen.getByText('4 items')).toBeDefined();

  choose('GPUI');
  expect(screen.getByText('Native code')).toBeDefined();
  expect(screen.queryByText('React code')).toBeNull();
  expect(screen.queryByRole('button', { name: 'Reset preview' })).toBeNull();
  const screenshot = screen.getByRole<HTMLImageElement>('img', { name: /Button rendered by GPUI/ });
  expect(screenshot.src).toMatch(/\/nsh-gpui\/Button\/620-(dark|light)\.webp$/);
  fireEvent.load(screenshot);
  choose('Compare GPUI with React');
  const slider = screen.getByRole('slider', { name: /React on the left/ });
  expect(screen.getByText('3 items').closest('[inert]')).toBeTruthy();
  fireEvent.change(slider, { target: { value: '75' } });
  expect(slider.getAttribute('aria-valuetext')).toBe('75% React, 25% GPUI');
  choose('Compare GPUI with React');
  expect(screen.queryByRole('slider')).toBeNull();

  choose('NSH');
  expect(preview()).toBe(native);
  expect(screen.queryByRole('button', { name: 'Add item' })).toBeNull();
  choose('React');
  expect(await screen.findByText('4 items')).toBeDefined();
  choose('Reset preview');
  expect(screen.getByText('3 items')).toBeDefined();
  choose('NSH');
  expect(preview()).toBe(native);
});

test('a failed native image never presents the live example as a GPUI result', () => {
  render(
    <ConfigProvider motion={motion}>
      <NshPreview name="Button" react={ButtonExample} />
    </ConfigProvider>,
  );
  expect(screen.queryByRole('img', { name: /rendered by GPUI/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'GPUI' }));
  fireEvent.click(screen.getByRole('button', { name: 'Compare GPUI with React' }));
  fireEvent.error(screen.getByRole('img', { name: /rendered by GPUI/ }));
  expect(screen.getByRole('alert').textContent).toMatch(/screenshot unavailable/);
  expect(screen.queryByText('3 items')).toBeNull();
  expect(screen.queryByRole('slider')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'NSH' }));
  expect(preview()).toBeDefined();
});
