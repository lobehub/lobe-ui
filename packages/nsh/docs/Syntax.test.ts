import { expect, test } from 'nsh/test';

import { codeInlines, decorations, diffDecorations } from '../src/syntax';
import { tokens } from '../src/tokens';

test('A numeric edit after emoji and CRLF keeps UTF-16 columns and the active theme', () => {
  const line = "const text = '🧪'; const value = 42;";
  const code = '// comment\r\n' + line;
  for (const theme of [tokens.dark, tokens.light]) {
    const ranges = decorations(code, 'example.ts', theme.syntax)!;
    const number = ranges.find(
      ({ range }) => range.start.line === 1 && range.start.column === line.indexOf('42'),
    );
    expect(number?.range.end.column).toBe(line.indexOf('42') + 2);
    expect((number?.style as { color?: string })?.color).toBe(theme.syntax.number);
  }
});

test('A patch retains both file offsets across multiple hunks and unchanged context', () => {
  const changes = diffDecorations(
    '',
    '',
    [
      '--- a/options.ts',
      '+++ b/options.ts',
      '@@ -10 +10,2 @@',
      ' const n = 2;',
      '+const s = 3;',
      '@@ -20 +21 @@',
      '-const m = 4;',
      '+const m = 5;',
      '',
    ].join('\n'),
    undefined,
    tokens.light.syntax,
  )!;
  const at = (side: 'new' | 'old', line: number) =>
    changes.find(
      (entry) =>
        entry.path === 'b/options.ts' &&
        entry.side === side &&
        entry.range.start.line === line &&
        entry.range.start.column === 10,
    );
  expect(at('new', 10)?.range.end.column).toBe(11);
  expect(at('old', 19)?.range.end.column).toBe(11);
  expect(at('new', 20)?.range.end.column).toBe(11);
  expect(at('old', 10)).toBe(undefined);
});

test('Highlighted code blocks preserve all source text and delegate unsupported languages', () => {
  const source = 'export const App = () => <div title="test">Hello</div>;\n';
  const runs = codeInlines(source, 'tsx', tokens.dark.syntax)!;
  const text = runs
    .flatMap((run) => (run.type === 'textStyle' ? run.content : []))
    .map((part) => (part.type === 'text' ? part.text : ''))
    .join('');
  expect(text).toBe(source);
  expect(codeInlines('fn hello() {}', 'unknownlang', tokens.dark.syntax)).toBe(undefined);
});

test('Strings containing comment markers keep subsequent numbers and comments aligned', () => {
  for (const [language, line] of [
    ['model.py', 'print("你好 🐰 #1", 42) # note'],
    ['src/main.rs', 'log!("https://例子", 42); // note'],
    ['go', 'fmt.Println("https://例子", 42) // note'],
    ['query.sql', "SELECT '--', 42 -- note"],
    ['script.sh', 'echo "#1" 42 # note'],
    ['main.cpp', 'print("/*", 42); // note'],
  ]) {
    const palette = tokens.light.syntax;
    const runs = decorations(line, language, palette)!;
    const at = (column: number) =>
      runs.find(({ range }) => range.start.column <= column && column < range.end.column)?.style as
        { color: string; fontStyle: string } | undefined;
    expect(at(line.search(/['"]/) + 1)?.color).toBe(palette.string);
    expect(at(line.indexOf('42'))?.color).toBe(palette.number);
    expect(at(line.indexOf('note'))?.color).toBe(palette.comment);
    expect(at(line.indexOf('note'))?.fontStyle).toBe('italic');
  }
});

test('A patch can infer Python and Rust highlighting from the destination path', () => {
  for (const [file, line] of [
    ['main.py', 'def greet(name):'],
    ['main.rs', 'fn greet() {}'],
  ]) {
    const patch = ['--- /dev/null', '+++ b/' + file, '@@ -0,0 +1 @@', '+' + line, ''].join('\n');
    const runs = diffDecorations('', '', patch, undefined, tokens.dark.syntax)!;
    const fn = runs.find(
      (run) => run.side === 'new' && run.range.start.column === line.indexOf('greet'),
    );
    expect((fn?.style as { color?: string })?.color).toBe(tokens.dark.syntax.function);
  }
});
