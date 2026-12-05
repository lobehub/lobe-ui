import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const a2uiDir = path.join(src, 'a2ui');

const sourceFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) {
      return file === a2uiDir || name === '__tests__' || name === 'demos' ? [] : sourceFiles(file);
    }
    return /\.(css|ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [file] : [];
  });

describe('a2ui isolation', () => {
  it('keeps every a2ui reference inside src/a2ui', () => {
    const offenders = sourceFiles(src)
      .filter((file) => /a2ui/i.test(readFileSync(file, 'utf8')))
      .map((file) => path.relative(root, file));
    expect(offenders).toEqual([]);
  });
});
