import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { captureHeight as height, captureWidths, openState } from '../packages/nsh/docs/openStates';

const root = fileURLToPath(new URL('../', import.meta.url));
const cwd = path.join(root, 'packages/nsh/docs');
const destination = path.join(root, 'public/nsh-gpui');
const run = (args: string[]) => execFileSync('nsh', args, { cwd, stdio: 'inherit' });

if (
  process.platform !== 'darwin' ||
  !execFileSync('nsh', ['--version'], { encoding: 'utf8' }).startsWith('nsh 0.12.0 ')
)
  throw new Error('Capture on macOS with NSH 0.12.0 and a 2× display.');
execFileSync('cwebp', ['-version']);
run(['check']);
execFileSync(process.execPath, ['--import', 'tsx', 'scripts/generateNshDocs.ts', '--check'], {
  cwd: root,
  stdio: 'inherit',
});

const examples = readdirSync(path.join(cwd, 'examples'), { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('.tsx'))
  .map((file) => path.basename(file, '.tsx'))
  .sort();
const selected = process.argv.slice(2);
for (const name of selected)
  if (!examples.includes(name)) throw new Error('Unknown NSH example ' + name);
const names = selected.length ? [...new Set(selected)] : examples;
const temp = mkdtempSync(path.join(cwd, '.nsh/gpui-'));

try {
  // Keep this test outside the normal test suite. NSH's default headless
  // engine has no pixels. Only the GPUI target runs these captures.
  const testFile = path.join(temp, 'Capture.test.ts');
  const captures = captureWidths.flatMap((width) =>
    ['light', 'dark'].map((colorScheme) => {
      const id = width + '-' + colorScheme;
      const directory = path.join(temp, id);
      mkdirSync(directory);
      const options = {
        width,
        height,
        colorScheme,
        reducedMotion: true,
        locale: 'en-US',
        fontScale: 1,
      };
      const code = `test('${id}',async()=>{
        const app=await open('../../Native.tsx',${JSON.stringify(options)});
        await capture(app, names, ${JSON.stringify(directory)}, ${width}, ${height});
      },600000);`;
      return { code, directory, id, width };
    }),
  );
  writeFileSync(
    testFile,
    [
      "import {open,test} from 'nsh/test';",
      "import {capture} from '../../capture';",
      'const names = ' + JSON.stringify(names) + ';',
      ...captures.map((c) => c.code),
    ].join('\n'),
  );
  run(['test', path.relative(cwd, testFile), '--target', 'gpui', '--headless', '--bail=1']);

  const output: { from: string; to: string }[] = [];
  for (const { directory, id, width } of captures) {
    const files = readdirSync(directory);
    const frames = names.flatMap((name) => {
      const initial = { name, source: name, target: id };
      return openState(name, width)
        ? [initial, { name, source: name + '.open', target: id + '-open' }]
        : [initial];
    });
    for (const { name, source, target } of frames) {
      const filename = files.find((file) => file.startsWith(source + '-') && file.endsWith('.png'));
      if (!filename) throw new Error('Missing GPUI capture for ' + source);
      const png = path.join(directory, filename);
      const data = readFileSync(png);
      if (data.readUInt32BE(16) !== width * 2 || data.readUInt32BE(20) !== height * 2)
        throw new Error('GPUI capture requires a 2× display.');
      const pixels = filename.slice(source.length + 1, -4);
      const webp = path.join(directory, source + '.webp');
      // Lossless encoding, with only the unused area below the measured box removed.
      execFileSync('cwebp', [
        '-quiet',
        '-lossless',
        '-exact',
        '-crop',
        '0',
        '0',
        String(width * 2),
        pixels,
        png,
        '-o',
        webp,
      ]);
      output.push({ from: webp, to: path.join(destination, name, target + '.webp') });
    }
  }
  for (const { from, to } of output) {
    mkdirSync(path.dirname(to), { recursive: true });
    copyFileSync(from, to);
  }
  console.log('Saved ' + output.length + ' native GPUI screenshots.');
} finally {
  rmSync(temp, { recursive: true, force: true });
  // NSH also compiles a runner keyed by the temporary directory name.
  rmSync(path.join(cwd, '.nsh/test', path.basename(temp)), { recursive: true, force: true });
}
