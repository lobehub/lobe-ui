import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/inputs.tsx `Switch`, a well row with
// the label and description on the left and a shadcn switch on the right.
const enabledHover = ':hover:not([data-disabled])';

const styles = stylex.create({
  description: {
    margin: 0,
    color: a2ui.fgMuted,
    fontSize: 11.5,
    lineHeight: 1.625,
  },
  label: {
    gap: 8,
    alignItems: 'center',
    color: a2ui.fg90,
    cursor: 'default',
    display: 'flex',
    fontSize: 13,
    fontWeight: 500,
    userSelect: 'none',
  },
  root: {
    padding: 0,
    borderColor: 'transparent',
    borderStyle: 'solid',
    borderWidth: 1,
    transition: 'all 150ms',
    backgroundColor: {
      'default': a2ui.input,
      [enabledHover]: a2ui.input,
      ':is([data-checked])': cssVar.colorPrimary,
      ':is([data-checked]):hover:not([data-disabled])': cssVar.colorPrimary,
    },
    boxShadow: 'none',
    opacity: { 'default': null, ':is([data-disabled])': 0.5 },
    height: 18.4,
    minWidth: 32,
    width: 32,
  },
  thumb: {
    transition: 'none',
    backgroundColor: {
      'default': cssVar.colorTextLightSolid,
      ':is([data-checked])': a2ui.primaryFg,
    },
    boxShadow: 'none',
    height: 16,
    width: 16,
  },
  well: {
    gap: 16,
    paddingBlock: 12,
    paddingInline: 14,
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    minWidth: 0,
    width: '100%',
  },
});

export const switchSkin: SkinRegistry['switch'] = {
  props: { stretchOnPress: false },
  styles: () => ({
    description: styles.description,
    field: [a2uiStyles.base, a2uiStyles.well, styles.well],
    label: styles.label,
    root: styles.root,
    thumb: styles.thumb,
  }),
};
