import { readFileSync } from 'node:fs';
import path from 'node:path';

import { captureReact, compareFrame, imageDirectory } from './nshReactPreview';

const results: {
  changed: number;
  heightDelta: number;
  name: string;
  open: boolean;
  pixels: number;
}[] = [];

// Compare the local GPUI assets with fresh React frames. A running server
// may still be serving the previous build's static assets.
await captureReact(process.argv.slice(2), 'all', async ({ page, png, id, width, height, open }) => {
  const name = id + (open ? '-open' : '');
  const native = readFileSync(path.join(imageDirectory, name + '.webp'));
  const measurements = await compareFrame(page, png, native, 'webp', width, height);
  results.push({ name, open, ...measurements });
});

const rate = (frame: { changed: number; pixels: number }) => (100 * frame.changed) / frame.pixels;
for (const open of [false, true]) {
  const group = results.filter((frame) => frame.open === open);
  if (!group.length) continue;
  const total = { changed: 0, pixels: 0 };
  for (const frame of group.sort((a, b) => rate(b) - rate(a))) {
    total.changed += frame.changed;
    total.pixels += frame.pixels;
    console.log(rate(frame).toFixed(3) + '%\t' + frame.heightDelta + ' px\t' + frame.name);
  }
  const maxDelta = Math.max(...group.map((frame) => Math.abs(frame.heightDelta)));
  console.log(
    group.length,
    open ? 'open' : 'default',
    'frames,',
    rate(total).toFixed(3) + '% of pixels differ by >32 RGB levels, max height delta',
    maxDelta,
    'px',
  );
}
