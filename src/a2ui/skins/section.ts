import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/layout.tsx` Section.
const styles = stylex.create({
  desc: {
    flexBasis: '100%',
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.625,
  },
  eyebrow: {
    lineHeight: null,
  },
  header: {
    alignItems: 'flex-start',
    minInlineSize: 0,
  },
  heading: {
    alignItems: 'baseline',
    columnGap: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    minInlineSize: 0,
    rowGap: 4,
  },
  title: {
    color: a2ui.fg,
    letterSpacing: '-0.025em',
    lineHeight: 1.5,
  },
  titleRow: {
    columnGap: 10,
  },
});

export const sectionSkin: SkinRegistry['section'] = {
  props: { gap: 12 },
  styles: () => ({
    desc: styles.desc,
    eyebrow: [a2uiStyles.label, styles.eyebrow],
    header: styles.header,
    heading: styles.heading,
    root: a2uiStyles.base,
    title: styles.title,
    titleRow: styles.titleRow,
  }),
};
