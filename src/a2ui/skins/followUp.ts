import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` FollowUp
// (`PILL_BUTTON`).
const styles = stylex.create({
  item: {
    borderColor: a2ui.line,
    paddingBlock: 6,
    backgroundColor: {
      'default': a2ui.surface,
      ':hover': `color-mix(in srgb, ${a2ui.fg} 4%, ${a2ui.surface})`,
    },
    color: a2ui.fg,
    fontFamily: null,
    fontSize: '0.875em',
    fontWeight: 500,
    lineHeight: 1.429,
  },
  root: {
    fontSize: null,
  },
  title: {
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
});

export const followUpSkin: SkinRegistry['followUp'] = {
  styles: () => ({
    item: styles.item,
    root: [a2uiStyles.base, styles.root],
    title: styles.title,
  }),
};
