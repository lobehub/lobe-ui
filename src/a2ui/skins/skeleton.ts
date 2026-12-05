import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

// Adapted from CopilotKit a2ui-playground (MIT): `.a2-shimmer` (styles/motion.css), the
// `t-skel-pulse` loop at `--pulse-dur: 1000ms` / `--pulse-min: 0.5`.
const pulse = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.5 },
});

// Adapted from CopilotKit a2ui-playground (MIT): renderers/feedback.tsx `Skeleton`.
const styles = stylex.create({
  bar: {
    borderRadius: 6,
  },
  line: {
    borderRadius: 4,
  },
  shimmer: {
    animationDuration: '1000ms',
    animationIterationCount: 'infinite',
    animationName: { default: pulse, [reducedMotion]: 'none' },
    animationTimingFunction: 'ease-in-out',
    backgroundColor: a2ui.shimmer,
  },
});

export const skeletonSkin: SkinRegistry['skeleton'] = {
  styles: ({ type }) =>
    !type || type === 'block'
      ? {}
      : {
          avatar: styles.shimmer,
          bar: [styles.shimmer, styles.bar],
          line: [styles.shimmer, styles.line],
          root: type !== 'text' && a2uiStyles.card,
        },
};
