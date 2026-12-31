import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const cwd = path.join(root, 'packages/nsh/docs');
const version = '0.12.0';
// Published SHA-256 digests of the NSH CLI archives. CI and Vercel have no system NSH.
const cliArchives: Record<string, string> = {
  'linux-x86_64': '51bfac1ad4a0cda659142aa786fb90de2f141ef26c8c93571348c13a9a693cb0',
  'linux-arm64': 'f944b07238214d1e625d49dde7a15652d838f759e44524fbe62a3a9ba0d3cbf3',
  'macos-arm64': '630bf19f5a5c056029a3d6d87053ba3432773b0d5abc936663c8932dd75ed5b2',
  'macos-x86_64': 'c916ac8ee3759f7e00db51b7b743e4acc367d6373632f37e61d9b019d578a10f',
};
async function resolveCli() {
  if (
    spawnSync('nsh', ['--version'], { encoding: 'utf8' }).stdout?.startsWith('nsh ' + version + ' ')
  )
    return 'nsh';
  const platform =
    (process.platform === 'darwin' ? 'macos' : process.platform) +
    '-' +
    (process.arch === 'x64' ? 'x86_64' : process.arch);
  const digest = cliArchives[platform];
  if (!digest) throw new Error('Install nsh ' + version + ' to build NSH previews on ' + platform);
  const cache = path.join(root, 'node_modules/.cache/nsh', version, platform);
  const binary = path.join(cache, 'nsh/bin/nsh');
  if (existsSync(binary)) return binary;
  mkdirSync(cache, { recursive: true });
  const temp = mkdtempSync(path.join(cache, 'download-'));
  try {
    const url =
      'https://github.com/longbridge/nsh/releases/download/v' +
      version +
      '/nsh-' +
      platform +
      '.tar.gz';
    console.log('Downloading ' + url);
    const res = await fetch(url);
    if (!res.ok) throw new Error('NSH download failed with HTTP ' + res.status);
    const data = Buffer.from(await res.arrayBuffer());
    if (createHash('sha256').update(data).digest('hex') !== digest)
      throw new Error('Unexpected NSH archive checksum');
    const archive = path.join(temp, 'release.tar.gz');
    writeFileSync(archive, data);
    execFileSync('tar', ['-xzf', archive, '-C', temp]);
    renameSync(path.join(temp, 'nsh'), path.join(cache, 'nsh'));
    return binary;
  } finally {
    rmSync(temp, { force: true, recursive: true });
  }
}

const cli = await resolveCli();
const run = (args: string[]) => execFileSync(cli, args, { cwd, stdio: 'inherit' });
// Let NSH package the highlighter as a lazy web chunk. GPUI needs no JS WASM host.
await build({
  build: {
    emptyOutDir: false,
    lib: {
      entry: path.join(root, 'scripts/nshHighlighter.ts'),
      fileName: () => 'highlight.js',
      formats: ['es'],
    },
    outDir: path.join(cwd, '.nsh'),
    target: 'es2022',
  },
  configFile: false,
  logLevel: 'warn',
  publicDir: false,
});
run(['check']);
execFileSync(process.execPath, ['--import', 'tsx', 'scripts/generateNshDocs.ts', '--web'], {
  cwd: root,
  stdio: 'inherit',
});
const out = mkdtempSync(path.join(cwd, '.nsh/site-'));
try {
  run(['package', 'Web.tsx', '--target', 'web', '--out', out]);
  const app = JSON.parse(readFileSync(path.join(cwd, 'nsh.json'), 'utf8'));
  const site = path.join(out, app.name);
  const destination = path.join(root, 'public/nsh-preview');
  renameSync(path.join(site, 'index.html'), path.join(site, 'preview.html'));
  for (const license of ['lucide-LICENSE.txt', 'boring-avatars-LICENSE.txt'])
    cpSync(path.join(cwd, '..', license), path.join(site, license));
  cpSync(
    path.join(cwd, '../src/vendor/js-tokens/LICENSE'),
    path.join(site, 'js-tokens-LICENSE.txt'),
  );
  const pierre = path.dirname(fileURLToPath(import.meta.resolve('@pierre/highlights')));
  for (const notice of ['LICENSE.md', 'NOTICE.md'])
    cpSync(path.join(pierre, '..', notice), path.join(site, 'pierre-highlights-' + notice));
  rmSync(destination, { recursive: true, force: true });
  cpSync(site, destination, {
    recursive: true,
    filter: (file) => !file.endsWith('.br') && !file.endsWith('.gz'),
  });
} finally {
  rmSync(out, { force: true, recursive: true });
}
