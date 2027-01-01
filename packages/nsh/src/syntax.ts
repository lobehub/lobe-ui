import type { TextStyle } from 'nsh';
import type { DiffDecoration, EditorDecoration, TextViewInline } from 'nsh/base';

import { languageTokens } from './languages';
import type { tokens } from './tokens';
import jsTokens, { type JSXToken, type Token } from './vendor/js-tokens/index.js';

type Palette = (typeof tokens)['light']['syntax'];
const maxLength = 32768;
const maxSpans = 2048;
type Kind = keyof Palette;

function scope(token: Token | JSXToken, after: string, json: boolean): Kind {
  const { type, value } = token;
  switch (type) {
    case 'MultiLineComment':
    case 'SingleLineComment':
    case 'HashbangComment': {
      return 'comment';
    }
    case 'JSXString':
    case 'RegularExpressionLiteral':
    case 'TemplateHead':
    case 'TemplateMiddle':
    case 'TemplateTail':
    case 'NoSubstitutionTemplate':
    case 'StringLiteral': {
      return json && /^\s*:/.test(after) ? 'declaration' : 'string';
    }
    case 'IdentifierName': {
      if (
        /^(?:const|let|var|function|class|enum|interface|type|true|false|async|import|export)$/.test(
          value,
        )
      )
        return 'declaration';
      if (
        /^(?:as|await|break|case|catch|continue|default|delete|do|else|extends|finally|for|from|if|in|instanceof|new|null|of|return|switch|this|throw|try|typeof|undefined|void|while|yield)$/.test(
          value,
        )
      )
        return 'operator';
      if (/^(?:string|number|boolean|never|any|unknown|bigint|symbol)$/.test(value)) return 'type';
      if (/^\s*\(/.test(after)) return 'function';
      return 'variable';
    }
    case 'JSXIdentifier': {
      return /^[A-Z]/.test(value) ? 'type' : 'number';
    }
    case 'NumericLiteral': {
      return 'number';
    }
    case 'Punctuator':
    case 'JSXPunctuator': {
      return 'operator';
    }
    default: {
      return 'variable';
    }
  }
}

interface Span {
  bold?: boolean;
  color: string;
  italic: boolean;
  text: string;
}

export type SyntaxHighlighter = (
  source: string,
  language: string,
  palette: Palette,
) => Span[] | undefined;
let highlighter: SyntaxHighlighter | undefined;

export function setSyntaxHighlighter(engine?: SyntaxHighlighter) {
  highlighter = engine;
}

function* javascriptTokens(source: string, ext: string) {
  let offset = 0;
  for (const token of jsTokens(source, { jsx: ext === 'tsx' || ext === 'jsx' })) {
    offset += token.value.length;
    const kind = scope(token, source.slice(offset, offset + 32), ext.startsWith('json'));
    yield { text: token.value, kind, italic: kind === 'comment' };
  }
}

// A bounded, synchronous pass for short snippets. Keep NSH's incremental
// native highlighter for large buffers and languages without a Lobe mapping.
function spans(source: string, language: string | null | undefined, palette: Palette) {
  const ext = language?.split('.').pop()?.toLowerCase();
  if (!ext || source.length > maxLength) return;
  if (!source) return [];
  const highlighted = highlighter?.(source, ext, palette);
  if (highlighted) return highlighted.length <= maxSpans ? highlighted : undefined;
  const stream = /^(?:[cm]?[jt]s|[jt]sx|typescript|javascript|jsonc?)$/.test(ext)
    ? javascriptTokens(source, ext)
    : languageTokens(source, ext);
  const result: Span[] = [];
  for (const { text, kind, italic } of stream) {
    const color = palette[kind];
    const last = result.at(-1);
    if (last && last.color === color && last.italic === italic) last.text += text;
    else result.push({ text, color, italic });
    if (result.length > maxSpans) return;
  }
  return result.length ? result : undefined;
}

export function codeInlines(
  source: string,
  language: string | undefined,
  palette: Palette,
): TextViewInline[] | undefined {
  return spans(source, language, palette)?.map(({ text, color, italic, bold }) => {
    let content: TextViewInline[] = [{ type: 'text', text }];
    if (italic) content = [{ type: 'emphasis', content }];
    if (bold) content = [{ type: 'strong', content }];
    return { type: 'textStyle', color, content };
  });
}

export function decorations(
  source: string,
  language: string | null | undefined,
  palette: Palette,
  {
    firstLine = 0,
    colorsOnly = false,
    fontWeight,
  }: {
    firstLine?: number;
    colorsOnly?: boolean;
    fontWeight?: EditorDecoration['fontWeight'];
  } = {},
): EditorDecoration[] | undefined {
  const parts = spans(source, language, palette);
  if (!parts) return;
  let end = { line: firstLine, column: 0 };
  const result: EditorDecoration[] = [];
  for (const { text, color, italic, bold } of parts) {
    const start = end;
    const lines = text.split(/\r\n?|\n/);
    end = {
      line: start.line + lines.length - 1,
      column: lines.length === 1 ? start.column + text.length : lines.at(-1)!.length,
    };
    if (text.trim()) {
      const style: TextStyle = {
        color,
        fontStyle: !colorsOnly && italic ? 'italic' : 'normal',
        fontWeight: !colorsOnly && bold ? 700 : undefined,
      };
      // Editor measures the font on the decoration itself, outside style.
      result.push({ range: { start, end }, style, fontWeight });
    }
  }
  return result;
}

export function diffDecorations(
  oldValue: string,
  newValue: string,
  patch: string | null | undefined,
  language: string | null | undefined,
  palette: Palette,
) {
  const result: DiffDecoration[] = [];
  let path: string | undefined;
  function add(oldText: string, newText: string, oldLine: number, newLine: number) {
    const before = decorations(oldText, language, palette, { firstLine: oldLine });
    const after = decorations(newText, language, palette, { firstLine: newLine });
    if (!before || !after || result.length + before.length + after.length > 2 * maxSpans)
      return false;
    for (const { range, style } of before) result.push({ range, style, path, side: 'old' });
    for (const { range, style } of after) result.push({ range, style, path, side: 'new' });
    return true;
  }
  if (!patch) return add(oldValue, newValue, 0, 0) ? result : undefined;
  // Diff decorations use file coordinates, not offsets into the patch.
  // Delegate multi-file patches (which require per-file paths) to NSH.
  if (
    patch.length > maxLength ||
    (patch.match(/^diff --git /gm)?.length ?? 0) > 1 ||
    (patch.match(/^\+\+\+ /gm)?.length ?? 0) > 1
  )
    return;
  const header = /^--- ([^\t\r\n]+).*\r?\n\+\+\+ ([^\t\r\n]+)/m.exec(patch);
  if (!header) return;
  path = header[2] === '/dev/null' ? header[1] : header[2];
  // Unprefixed unified patches keep the paths literally, including b/.
  if (/^diff --git /m.test(patch)) path = path.replace(/^[ab]\//, '');
  language ??= path;
  const hunks = patch.split(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@[^\n]*\n/gm);
  if (hunks.length < 4) return;
  for (let i = 1; i < hunks.length; i += 3) {
    const before: string[] = [],
      after: string[] = [];
    for (const row of hunks[i + 2].split('\n')) {
      if (row[0] === ' ' || row[0] === '-') before.push(row.slice(1));
      if (row[0] === ' ' || row[0] === '+') after.push(row.slice(1));
    }
    if (
      !add(
        before.join('\n'),
        after.join('\n'),
        Math.max(0, Number(hunks[i]) - 1),
        Math.max(0, Number(hunks[i + 1]) - 1),
      )
    )
      return;
  }
  return result;
}
