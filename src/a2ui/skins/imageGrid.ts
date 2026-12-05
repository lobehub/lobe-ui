import * as stylex from '@stylexjs/stylex';

import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit `@copilotkit/react-core` (MIT), Gen UI standard `ImageGrid`.
const styles = stylex.create({
  caption: {
    color: a2ui.fgMuted,
    fontSize: 12,
    lineHeight: 1.333,
  },
  tile: {
    borderRadius: 8,
  },
});

export const imageGridSkin: SkinRegistry['imageGrid'] = {
  props: { variant: 'borderless' },
  styles: () => ({
    caption: styles.caption,
    tile: styles.tile,
  }),
};
