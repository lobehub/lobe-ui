import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` FollowUp
// (`PILL_BUTTON`).
export const styles = stylex.create({
  item: {
    font: 'inherit',
    margin: 0,
    borderColor: `var(--lobe-fill-border, ${cssVar.colorFill})`,
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingBlock: 4,
    paddingInline: 12,
    backgroundColor: { 'default': cssVar.colorBgContainer, ':hover': cssVar.colorFillTertiary },
    color: cssVar.colorText,
    cursor: 'pointer',
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
    textAlign: 'start',
    transitionDuration: '150ms',
    transitionProperty: 'background-color, border-color',
  },
  items: {
    gap: 8,
    display: 'flex',
    flexWrap: 'wrap',
  },
  root: {
    gap: 8,
    color: cssVar.colorText,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
  },
  title: {
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
  },
});
