import { walk } from '../../ast';
import type { Rule } from '../../report';
import { buttonElements, DEPRECATED_BUTTON_PROPS } from '../../transforms/button';

/** Reports the deprecated Button props the transform could not rewrite. */
export const leftoverButtonProps: Rule = ({ ast, report }) => {
  const { isButton, size } = buttonElements(ast);
  if (size === 0) return;

  walk(ast, (node) => {
    if (node.type !== 'JSXOpeningElement' || !isButton(node)) return;
    for (const attribute of node.attributes) {
      if (attribute.type !== 'JSXAttribute' || attribute.name.type !== 'JSXIdentifier') continue;
      const { name } = attribute.name;
      if (!DEPRECATED_BUTTON_PROPS.has(name)) continue;
      report(attribute, {
        anchor: 'migrating-from-type-ghost-and-danger',
        message:
          'Move `type` / `ghost` / `danger` to `variant` / `color` by hand: the value is not a static string or a ternary of them, `outdent` is dynamic, the element already sets `variant` / `color`, or it spreads props that may carry them (an explicit `color` would override a spread `danger`).',
        rule: 'B1',
      });
    }
  });
};

export const buttonRules: Rule[] = [leftoverButtonProps];
