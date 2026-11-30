import type { Expression, File, JSXAttribute, JSXOpeningElement, Node } from '@babel/types';

import { namedImports, walk } from '../../ast';
import type { Transform } from '../../transform';

type Variant = 'solid' | 'filled' | 'outlined' | 'dashed' | 'borderless' | 'text' | 'link';
type Color = 'default' | 'primary' | 'danger';

/** A static value, or a `test ? a : b` choice between two of them. */
type Choice<T> = { test: string; whenFalse: Choice<T>; whenTrue: Choice<T> } | { value: T };

export const DEPRECATED_BUTTON_PROPS = new Set<string>(['type', 'ghost', 'danger']);
const TYPES = new Set(['default', 'primary', 'dashed', 'fill', 'link', 'text']);

export type SourceFilter = (source: string) => boolean;

const fromLobeUi: SourceFilter = (source) => source === '@lobehub/ui';

/**
 * Local names of the elements that take Button props: `Button`, `SplitButton`, `SplitButton.Main`.
 * A default import counts as `Button` only for a source the filter accepts other than the package
 * root (the library's own `@/Button`).
 */
export const buttonElements = (ast: File, isSource: SourceFilter = fromLobeUi) => {
  const buttons = new Set<string>();
  const splits = new Set<string>();
  for (const { name, specifier } of namedImports(ast, isSource)) {
    if (specifier.type !== 'ImportSpecifier') continue;
    if (name === 'Button') buttons.add(specifier.local.name);
    if (name === 'SplitButton') splits.add(specifier.local.name);
  }
  for (const node of ast.program.body) {
    if (node.type !== 'ImportDeclaration' || !isSource(node.source.value)) continue;
    if (node.source.value === '@lobehub/ui') continue;
    for (const specifier of node.specifiers)
      if (specifier.type === 'ImportDefaultSpecifier') buttons.add(specifier.local.name);
  }
  return {
    isButton: (node: JSXOpeningElement) => {
      const { name } = node;
      if (name.type === 'JSXIdentifier') return buttons.has(name.name) || splits.has(name.name);
      return (
        name.type === 'JSXMemberExpression' &&
        name.object.type === 'JSXIdentifier' &&
        splits.has(name.object.name) &&
        name.property.name === 'Main'
      );
    },
    size: buttons.size + splits.size,
  };
};

const attributeName = (attribute: JSXOpeningElement['attributes'][number]) =>
  attribute.type === 'JSXAttribute' && attribute.name.type === 'JSXIdentifier'
    ? attribute.name.name
    : undefined;

const stringOf = (node: Node): string | null | undefined => {
  if (node.type === 'StringLiteral') return node.value;
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0)
    return node.quasis[0].value.cooked ?? undefined;
  if (node.type === 'Identifier' && node.name === 'undefined') return null;
  if (node.type === 'NullLiteral') return null;
  return undefined;
};

const SIMPLE_TEST = new Set([
  'Identifier',
  'MemberExpression',
  'OptionalMemberExpression',
  'CallExpression',
  'OptionalCallExpression',
  'UnaryExpression',
  'ThisExpression',
]);

const testCode = (node: Expression, code: string) => {
  const text = code.slice(node.start!, node.end!);
  return SIMPLE_TEST.has(node.type) ? text : `(${text})`;
};

/** `type`: a static name, or a ternary between static names. `undefined` means the default. */
const parseType = (node: Expression, code: string): Choice<string> | undefined => {
  const value = stringOf(node);
  if (value === null) return { value: 'default' };
  if (value !== undefined) return TYPES.has(value) ? { value } : undefined;
  if (node.type !== 'ConditionalExpression') return;
  const whenTrue = parseType(node.consequent, code);
  const whenFalse = parseType(node.alternate, code);
  if (!whenTrue || !whenFalse) return;
  return { test: testCode(node.test, code), whenFalse, whenTrue };
};

/** A boolean prop: shorthand, `{true}` / `{false}`, or any expression read for truthiness. */
const parseFlag = (attribute: JSXAttribute | undefined, code: string): Choice<boolean> => {
  if (!attribute) return { value: false };
  const { value } = attribute;
  if (!value) return { value: true };
  if (value.type !== 'JSXExpressionContainer' || value.expression.type === 'JSXEmptyExpression')
    return { value: true };
  const { expression } = value;
  if (expression.type === 'BooleanLiteral') return { value: expression.value };
  const text = stringOf(expression);
  if (text !== undefined) return { value: Boolean(text) };
  return {
    test: testCode(expression, code),
    whenFalse: { value: false },
    whenTrue: { value: true },
  };
};

/** `{...stylex.props(...)}` only carries `className` / `style`, never Button props. */
const isStyleSpread = (item: JSXOpeningElement['attributes'][number]) => {
  if (item.type !== 'JSXSpreadAttribute' || item.argument.type !== 'CallExpression') return false;
  const { callee } = item.argument;
  return (
    callee.type === 'MemberExpression' &&
    callee.object.type === 'Identifier' &&
    callee.object.name === 'stylex' &&
    callee.property.type === 'Identifier' &&
    callee.property.name === 'props'
  );
};

const map = <T, U>(choice: Choice<T>, fn: (value: T) => Choice<U>): Choice<U> =>
  'value' in choice
    ? fn(choice.value)
    : {
        test: choice.test,
        whenFalse: map(choice.whenFalse, fn),
        whenTrue: map(choice.whenTrue, fn),
      };

const simplify = <T>(choice: Choice<T>): Choice<T> => {
  if ('value' in choice) return choice;
  const whenTrue = simplify(choice.whenTrue);
  const whenFalse = simplify(choice.whenFalse);
  if ('value' in whenTrue && 'value' in whenFalse && whenTrue.value === whenFalse.value)
    return whenTrue;
  return { test: choice.test, whenFalse, whenTrue };
};

// Mirrors `resolveButtonAppearance` in @lobehub/ui: the old `text` and `ghost` looks are
// `borderless`; a `text` button lined up with copy through `outdent` becomes `text`.
const legacyVariant = (type: string, ghost: boolean, outdent: boolean): Variant => {
  if (type === 'link') return 'link';
  if (type === 'text') return outdent ? 'text' : 'borderless';
  if (ghost) return 'borderless';
  if (type === 'primary') return 'solid';
  if (type === 'dashed') return 'dashed';
  if (type === 'fill') return 'filled';
  return 'outlined';
};

const render = <T extends string>(choice: Choice<T>, quote: string): string => {
  if ('value' in choice) return `${quote}${choice.value}${quote}`;
  const branch = (inner: Choice<T>) => {
    const text = render(inner, quote);
    return 'value' in inner ? text : `(${text})`;
  };
  return `${choice.test} ? ${branch(choice.whenTrue)} : ${branch(choice.whenFalse)}`;
};

const attribute = <T extends string>(
  name: string,
  choice: Choice<T>,
  fallback: T,
  braces: boolean,
) => {
  if ('value' in choice) {
    if (choice.value === fallback) return;
    return braces ? `${name}={'${choice.value}'}` : `${name}="${choice.value}"`;
  }
  return `${name}={${render(choice, "'")}}`;
};

export const createButtonVariant =
  (isSource: SourceFilter = fromLobeUi): Transform =>
  ({ ast, code, ms }) => {
    const { isButton, size } = buttonElements(ast, isSource);
    if (size === 0) return;
    // Follow the file's attribute style when there is no `type` to copy it from.
    const preferBraces = (code.match(/=\{'/g)?.length ?? 0) >= (code.match(/="/g)?.length ?? 0);

    walk(ast, (node) => {
      if (node.type !== 'JSXOpeningElement' || !isButton(node)) return;

      const attributes = new Map<string, JSXAttribute>();
      for (const item of node.attributes) {
        const name = attributeName(item);
        if (name) attributes.set(name, item as JSXAttribute);
      }
      // Already on the new API, or nothing to move: leave it for the report.
      if (attributes.has('variant') || attributes.has('color')) return;
      // A spread may carry `type` / `ghost` / `danger` too, and an explicit `color` would
      // override a spread `danger`: leave it for the report.
      if (
        node.attributes.some((item) => item.type === 'JSXSpreadAttribute' && !isStyleSpread(item))
      )
        return;
      if (![...DEPRECATED_BUTTON_PROPS].some((name) => attributes.has(name))) return;

      const typeAttribute = attributes.get('type');
      let type: Choice<string> = { value: 'default' };
      if (typeAttribute) {
        const { value } = typeAttribute;
        const expression =
          value?.type === 'JSXExpressionContainer' && value.expression.type !== 'JSXEmptyExpression'
            ? value.expression
            : value?.type === 'StringLiteral'
              ? value
              : undefined;
        const parsed = expression && parseType(expression, code);
        if (!parsed) return;
        type = parsed;
      }
      const ghost = parseFlag(attributes.get('ghost'), code);
      const danger = parseFlag(attributes.get('danger'), code);
      const outdent = parseFlag(attributes.get('outdent'), code);
      // Only a static `outdent` can decide between `text` and `borderless`.
      if (!('value' in outdent)) return;

      const variant = simplify(
        map(type, (t) =>
          map(ghost, (g): Choice<Variant> => ({ value: legacyVariant(t, g, outdent.value) })),
        ),
      );
      const color = simplify(
        map(danger, (d) =>
          d
            ? { value: 'danger' as Color }
            : map(type, (t): Choice<Color> => ({ value: t === 'primary' ? 'primary' : 'default' })),
        ),
      );

      const braces = typeAttribute ? typeAttribute.value?.type !== 'StringLiteral' : preferBraces;
      const replacement = [
        attribute('variant', variant, 'outlined', braces),
        attribute('color', color, 'default', braces),
      ]
        .filter(Boolean)
        .join(' ');

      // `outdent` is only typed next to `type="text"`, so it goes with it.
      const isText = 'value' in type && type.value === 'text';
      const removed = node.attributes.filter((item) => {
        const name = attributeName(item);
        if (name === 'outdent') return isText;
        return name !== undefined && DEPRECATED_BUTTON_PROPS.has(name);
      });

      removed.forEach((item, index) => {
        if (index === 0 && replacement) {
          ms.overwrite(item.start!, item.end!, replacement);
          return;
        }
        const position = node.attributes.indexOf(item);
        const previous = position > 0 ? node.attributes[position - 1].end! : node.name.end!;
        ms.remove(previous, item.end!);
      });
    });
  };

export const buttonVariant = createButtonVariant();

export const buttonTransforms: Transform[] = [buttonVariant];
