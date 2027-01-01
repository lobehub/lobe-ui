// GPUI's JS runtime has no WebAssembly. Keep this fallback lexical and bounded.
// Match quoted literals before comment markers so "https://" and "#" survive edits.
const quoted = /"(?:\\[\s\S]|[^"\\\r\n])*"?|'(?:\\[\s\S]|[^'\\\r\n])*'?/.source;
const block = /\/\*[\s\S]*?(?:\*\/|$)/.source;
const common = /\s+|0[xX][\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[Ee][+-]?\d+)?|[a-zA-Z_$][\w$]*|./
  .source;
const scanner = (special: RegExp) => new RegExp([special.source, quoted, common].join('|'), 'g');
const compiled = scanner(new RegExp([block, /\/\/[^\r\n]*|`[^`]*`?/.source].join('|')));
const python = scanner(/#[^\r\n]*|"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)/);
const sql = scanner(new RegExp([block, /--[^\r\n]*|`[^`]*`?/.source].join('|')));
const shell = scanner(/#[^\r\n]*/);

function grammar(lang: string) {
  if (/^(py|pyi|python)$/.test(lang)) return python;
  if (/^(sql|sqlite|postgres|postgresql|mysql)$/.test(lang)) return sql;
  if (/^(sh|bash|zsh|shell)$/.test(lang)) return shell;
  if (/^(rs|rust|go|golang|c|h|cc|cpp|hpp|c\+\+|cs|csharp|java|kt|kotlin|swift|dart)$/.test(lang))
    return compiled;
}

const declarations = new Set(
  'as async class const def enum export extern final fn func fun function impl import interface let mod mut namespace package private protected pub public static struct trait type typedef using val var void'.split(
    ' ',
  ),
);
const keywords = new Set(
  'and await break case catch continue default do else elif except finally for from if in is match new not of or raise return switch throw try use while with yield'.split(
    ' ',
  ),
);
const types =
  /^(?:[uif](?:8|16|32|64|128|size)|u?int\d*|float\d*|str|bool|boolean|byte|char|double|long|short|string|[A-Z]\w*)$/;
const sqlWords = new Set(
  'ALL ALTER AND AS ASC BETWEEN BY CASE COUNT CREATE DATABASE DEFAULT DELETE DESC DISTINCT DROP ELSE END EXISTS FALSE FROM GROUP HAVING IN INDEX INNER INSERT INTO IS JOIN KEY LEFT LIKE LIMIT NOT NULL OFFSET ON OR ORDER OUTER PRIMARY RIGHT SELECT SET TABLE THEN TRUE UNION UPDATE VALUES WHEN WHERE WITH'.split(
    ' ',
  ),
);

export function* languageTokens(source: string, language: string) {
  const pattern = grammar(language);
  if (!pattern) return;
  let command = true;
  for (const match of source.matchAll(pattern)) {
    const text = match[0];
    const next = source.slice(match.index + text.length, match.index + text.length + 32);
    const kind = () => {
      if (/^\s/.test(text)) return 'variable';
      if (/^(?:#|\/\/|\/\*|--)/.test(text)) return 'comment';
      if (/^["'`]/.test(text)) return 'string';
      if (/^\d/.test(text)) return 'number';
      if (!/^\w|^\$/.test(text)) return 'operator';
      if (pattern === sql) return sqlWords.has(text.toUpperCase()) ? 'operator' : 'variable';
      if (keywords.has(text)) return 'operator';
      if (pattern === shell) return command && !next.startsWith('=') ? 'function' : 'variable';
      if (declarations.has(text) || /^(?:True|False|true|false)$/.test(text)) return 'declaration';
      if (/^(?:None|null|nil|self|this)$/.test(text)) return 'operator';
      if (types.test(text)) return 'type';
      return /^\s*\(/.test(next) ? 'function' : 'variable';
    };
    const scope = kind();
    yield {
      text,
      kind: scope,
      italic: scope === 'comment' || (pattern !== sql && keywords.has(text)),
    } as const;
    if (/^[;|&]|[\r\n]/.test(text)) command = true;
    else if (text.trim()) command = false;
  }
}
