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
        anchor: 'migrating-from-type-and-ghost',
        message:
          'Move `type` / `ghost` to `variant` by hand: the value is not a static string or a ternary of them, `outdent` is dynamic, the element already sets `variant`, or it spreads props that may carry them (an explicit `variant` would override a spread `type`).',
        rule: 'B1',
      });
    }
  });
};

export const buttonRules: Rule[] = [leftoverButtonProps];
