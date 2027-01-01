import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { defineConfig, type DtsOptions } from 'tsdown';

import { componentStylesheets } from './config/componentStylesheets.ts';
import { lobeUiStylex } from './config/lobeUiCss.ts';
import { stripDeadTokenInterpolationsPlugin } from './config/stripDeadTokenInterpolations.ts';
import { stylexOptions } from './config/stylex.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
};

const external = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
];

// 动态查找所有 src/*/index.ts 文件
const srcDir = resolve(root, 'src');
const packageEntries = readdirSync(srcDir)
  .filter((dir) => {
    const dirPath = join(srcDir, dir);
    return statSync(dirPath).isDirectory() && existsSync(join(dirPath, 'index.ts'));
  })
  .map((dir) => `src/${dir}/index.ts`)
  .sort();

const { css, transform } = lobeUiStylex({
  components: componentStylesheets(srcDir),
  stylex: { ...stylexOptions, dev: false },
});

// TypeScript 6 option omitted from get-tsconfig types (enabled by default in TypeScript 7).
const dtsCompilerOptions: NonNullable<DtsOptions['compilerOptions']> & {
  stableTypeOrdering: true;
} = { stableTypeOrdering: true };

export default defineConfig({
  dts: { compilerOptions: dtsCompilerOptions },
  entry: [
    'src/index.ts',
    // packages
    ...packageEntries,
    'src/FormKit/index.ts',
    'src/i18n/resources/index.ts',
  ],
  deps: {
    neverBundle: external,
    resolveDepSubpath: true,
  },
  format: ['esm'],

  outDir: 'es',
  outputOptions: { assetFileNames: '[name][extname]' },
  plugins: [css, transform, stripDeadTokenInterpolationsPlugin()],

  sourcemap: true,
  unbundle: true,
});
