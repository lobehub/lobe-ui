import { codeToTokens, isSupportedLanguage } from '@pierre/highlights';

import theme from '../src/Highlighter/theme/lobe-highlights-theme';

// The React theme uses CSS variables. The native decoration API takes resolved colors.
const colors = {
  'var(--lobe-color-info)': 'operator',
  'var(--lobe-color-success)': 'string',
  'var(--lobe-color-text)': 'variable',
  'var(--lobe-color-text-quaternary)': 'comment',
  'var(--lobe-color-warning)': 'type',
  'var(--lobe-geekblue-10)': 'function',
  'var(--lobe-purple-10)': 'declaration',
  'var(--lobe-volcano-10)': 'number',
} as const;

type Palette = Record<(typeof colors)[keyof typeof colors], string>;

export function highlight(source: string, lang: string, palette: Palette) {
  if (!isSupportedLanguage(lang)) return;
  const spans = [];
  let offset = 0;
  // Tokens omit line endings. Keep every UTF-16 unit, including blank lines and CRLF.
  for (const line of codeToTokens(source, { lang, theme }).tokens) {
    for (const token of line) {
      if (token.offset > offset) {
        spans.push({
          color: palette.variable,
          italic: false,
          text: source.slice(offset, token.offset),
        });
      }
      const key = colors[token.color as keyof typeof colors] ?? 'variable';
      spans.push({
        bold: Boolean((token.fontStyle ?? 0) & 2),
        color: palette[key],
        italic: Boolean((token.fontStyle ?? 0) & 1),
        text: token.content,
      });
      offset = token.offset + token.content.length;
    }
  }
  if (offset < source.length)
    spans.push({ color: palette.variable, italic: false, text: source.slice(offset) });
  return spans;
}
