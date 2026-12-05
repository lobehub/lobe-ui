import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/content.tsx` VideoEmbed.
const styles = stylex.create({
  caption: {
    color: a2ui.fgMuted,
    fontSize: 12,
  },
  frame: {
    borderColor: a2ui.line,
    borderRadius: 12,
  },
});

export const videoEmbedSkin: SkinRegistry['videoEmbed'] = {
  styles: () => ({
    caption: styles.caption,
    frame: styles.frame,
    root: a2uiStyles.base,
  }),
};
