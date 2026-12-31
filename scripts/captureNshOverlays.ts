import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { captureReact, imageDirectory } from './nshReactPreview';

// A live React portal would escape the comparison clip and take keyboard
// focus. Save just the open states and render the default examples live.
const files = new Map<string, Buffer>();
execFileSync('cwebp', ['-version']);
await captureReact(process.argv.slice(2), 'overlays', ({ id, png }) => {
  files.set(
    id + '-react-open.webp',
    execFileSync('cwebp', ['-quiet', '-lossless', '-exact', '-o', '-', '--', '-'], { input: png }),
  );
});

for (const [file, data] of files) {
  const output = path.join(imageDirectory, file);
  mkdirSync(path.dirname(output), { recursive: true });
  writeFileSync(output, data);
}
console.log('Saved ' + files.size + ' React overlay screenshots.');
