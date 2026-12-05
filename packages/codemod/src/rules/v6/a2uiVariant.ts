import type { Node } from '@babel/types';

import { namedImports, walk } from '../../ast';
import { DOCS_URL, type ReportItem, type Rule } from '../../report';

const A2UI_VARIANTS = new Set(['a2ui', 'a2ui-callout']);
const DATA_VARIANT = /data-variant\s*=\s*["']?a2ui["'\]]/;
const DATA_VARIANT_GLOBAL = new RegExp(DATA_VARIANT.source, 'g');

const VARIANT_MESSAGE =
  '`variant="a2ui"` is gone since 6.29: drop it and wrap the tree in `A2uiScope` from `@lobehub/ui/a2ui`, which draws every component inside it in the A2UI look.';
const CALLOUT_MESSAGE =
  '`variant="a2ui-callout"` is gone since 6.29: use `variant="callout"` inside `A2uiScope` from `@lobehub/ui/a2ui`.';
const SELECTOR_MESSAGE =
  'Components inside `A2uiScope` no longer set `data-variant="a2ui"` (charts from @lobehub/charts still do); target their stable `lobe-*` class names instead.';

const a2uiValues = (node: Node): string[] => {
  const values: string[] = [];
  walk(node, (child) => {
    if (child.type === 'StringLiteral' && A2UI_VARIANTS.has(child.value)) values.push(child.value);
  });
  return values;
};

export const a2uiVariant: Rule = ({ ast, report }) => {
  const locals = new Set(
    namedImports(
      ast,
      (source) => source === '@lobehub/ui' || source.startsWith('@lobehub/ui/'),
    ).flatMap(({ specifier }) =>
      specifier.type === 'ImportSpecifier' ? [specifier.local.name] : [],
    ),
  );

  walk(ast, (node) => {
    if (node.type === 'StringLiteral' || node.type === 'TemplateLiteral') {
      const text =
        node.type === 'StringLiteral' ? node.value : node.quasis.map((q) => q.value.raw).join('');
      if (DATA_VARIANT.test(text))
        report(node, { anchor: 'a2ui-look', message: SELECTOR_MESSAGE, rule: 'R14' });
      return;
    }
    if (node.type !== 'JSXOpeningElement' || node.name.type !== 'JSXIdentifier') return;
    if (!locals.has(node.name.name)) return;
    for (const attribute of node.attributes) {
      if (
        attribute.type !== 'JSXAttribute' ||
        attribute.name.name !== 'variant' ||
        !attribute.value
      )
        continue;
      const values = a2uiValues(attribute.value);
      if (values.length === 0) continue;
      report(attribute, {
        anchor: 'a2ui-look',
        message: values.includes('a2ui-callout') ? CALLOUT_MESSAGE : VARIANT_MESSAGE,
        rule: 'R14',
      });
    }
  });
};

export const collectA2uiStyleReport = (code: string, file: string): ReportItem[] =>
  code.split('\n').flatMap((text, index) => {
    const match = DATA_VARIANT_GLOBAL.exec(text);
    DATA_VARIANT_GLOBAL.lastIndex = 0;
    if (!match) return [];
    return [
      {
        anchor: `${DOCS_URL}#a2ui-look`,
        column: match.index + 1,
        file,
        level: 'error' as const,
        line: index + 1,
        message: SELECTOR_MESSAGE,
        rule: 'R14' as const,
        snippet: text.trim(),
      },
    ];
  });
