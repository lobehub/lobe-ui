// The web build bundles the React highlighter before packaging this lazy chunk.
declare module '*/highlight.js' {
  export const highlight: import('../src/syntax').SyntaxHighlighter;
}
