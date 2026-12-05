import * as stylex from '@stylexjs/stylex';

import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit `@copilotkit/react-core` (MIT), Gen UI standard `Math`: a 16px base and
// a display formula without KaTeX's block margin.
const styles = stylex.create({
  block: {
    overflowX: null,
    overflowY: null,
    paddingBlock: null,
    fontSize: 16,
  },
});

export const mathFormulaSkin: SkinRegistry['mathFormula'] = {
  props: { displayMargin: false },
  styles: ({ block }) => ({
    root: block && styles.block,
  }),
};
