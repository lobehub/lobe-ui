import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Adapted from the CopilotKit playground (MIT), `renderers/inputs.tsx` ButtonGroup (a shadcn
// `ToggleGroup type="single" spacing={0}`), restyled with lobe-ui tokens.
export const styles = stylex.create({
  field: {
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: cssVar.fontFamily,
    lineHeight: cssVar.lineHeight,
    minWidth: 0,
    width: '100%',
  },
  group: {
    padding: 2,
    borderRadius: cssVar.borderRadiusLG,
    alignItems: 'center',
    backgroundColor: cssVar.colorFillTertiary,
    boxSizing: 'border-box',
    display: 'flex',
    maxWidth: '100%',
    overflowX: 'auto',
    width: 'fit-content',
  },
  head: {
    gap: 12,
    alignItems: 'baseline',
    display: 'flex',
    justifyContent: 'space-between',
    minWidth: 0,
  },
  item: {
    font: 'inherit',
    margin: 0,
    borderRadius: cssVar.borderRadius,
    borderStyle: 'none',
    borderWidth: 0,
    gap: 4,
    outline: 'none',
    paddingInline: 12,
    alignItems: 'center',
    backgroundColor: {
      'default': 'transparent',
      ':hover:not(:disabled)': cssVar.colorFillSecondary,
    },
    boxShadow: { 'default': null, ':focus-visible': `0 0 0 3px ${cssVar.colorPrimaryBorder}` },
    color: { 'default': cssVar.colorTextSecondary, ':hover:not(:disabled)': cssVar.colorText },
    cursor: { 'default': 'pointer', ':disabled': 'not-allowed' },
    display: 'inline-flex',
    flexShrink: 0,
    fontSize: cssVar.fontSize,
    justifyContent: 'center',
    lineHeight: 1.5,
    opacity: { 'default': null, ':disabled': 0.5 },
    transitionDuration: '150ms',
    transitionProperty: 'all',
    whiteSpace: 'nowrap',
    height: 28,
    minWidth: 32,
  },
  itemOn: {
    backgroundColor: {
      'default': cssVar.colorBgElevated,
      ':hover:not(:disabled)': cssVar.colorBgElevated,
    },
    boxShadow: cssVar.boxShadowTertiary,
    color: cssVar.colorText,
  },
  label: {
    overflow: 'hidden',
    color: cssVar.colorText,
    cursor: 'default',
    fontSize: cssVar.fontSize,
    fontWeight: 500,
    textOverflow: 'ellipsis',
    userSelect: 'none',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});
