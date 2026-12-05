import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { styles as surfaceStyles } from '@/dashboard/Surface/style';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), the `.a2-card` header and body.
const styles = stylex.create({
  body: {
    '--surface-pad-block': '14px',
    'padding': null,
    'paddingBlock': 14,
    'paddingInline': 16,
  },
  desc: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.625,
    marginBlockStart: 0,
  },
  header: {
    paddingBlock: 12,
    alignItems: 'center',
    borderBlockEndColor: a2ui.line,
    minBlockSize: 0,
  },
  root: {
    '--lobe-surface-bg': null,
    '--lobe-surface-bg-solid': null,
  },
  title: {
    lineHeight: 1.5,
  },
});

export const a2uiCard = [a2uiStyles.base, a2uiStyles.card, styles.root] as const;

export const surfaceSkin: SkinRegistry['surface'] = {
  styles: ({ href }) => ({
    body: styles.body,
    desc: styles.desc,
    header: styles.header,
    root: [a2uiCard, Boolean(href) && surfaceStyles.cardLinked],
    title: [a2uiStyles.title, styles.title],
  }),
};
