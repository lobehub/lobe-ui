import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const fieldKitStyles = stylex.create({
  controlFixed: {
    flex: 'none',
    alignItems: 'stretch',
  },
  extra: {
    color: cssVar.colorTextDescription,
    fontSize: 12,
  },
  required: {
    color: cssVar.colorError,
    marginInlineStart: 4,
  },
});

const buttonFocus = {
  outlineColor: { 'default': null, ':focus-visible': cssVar.colorPrimaryBorder },
  outlineOffset: { 'default': null, ':focus-visible': 1 },
  outlineStyle: { 'default': null, ':focus-visible': 'solid' },
  outlineWidth: { 'default': null, ':focus-visible': 2 },
} as const;

export const plainStyles = stylex.create({
  block: {
    flex: '1',
  },
  button: {
    ...buttonFocus,
    borderRadius: cssVar.borderRadius,
    borderStyle: 'solid',
    borderWidth: 1,
    gap: 6,
    paddingBlock: 0,
    paddingInline: 15,
    alignItems: 'center',
    boxSizing: 'border-box',
    cursor: { 'default': 'pointer', ':disabled': 'not-allowed' },
    display: 'inline-flex',
    fontFamily: 'inherit',
    fontSize: cssVar.fontSize,
    fontWeight: 500,
    justifyContent: 'center',
    lineHeight: 1,
    opacity: { 'default': null, ':disabled': 0.5 },
    maxWidth: '100%',
    minHeight: 32,
  },
  extra: {
    color: cssVar.colorTextDescription,
    fontSize: 12,
  },
  field: {
    gap: 6,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
  footer: {
    gap: 8,
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  label: {
    margin: 0,
    padding: 0,
    color: cssVar.colorTextSecondary,
    display: 'block',
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  required: {
    color: cssVar.colorError,
    marginInlineStart: 4,
  },
  reset: {
    borderColor: cssVar.colorBorder,
    backgroundColor: {
      'default': cssVar.colorBgContainer,
      ':hover:not(:disabled)': cssVar.colorFillTertiary,
    },
    color: cssVar.colorText,
  },
  root: {
    gap: 16,
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '100%',
    minWidth: 0,
  },
  submit: {
    borderColor: 'transparent',
    backgroundColor: {
      'default': cssVar.colorPrimary,
      ':hover:not(:disabled)': cssVar.colorPrimaryHover,
    },
    color: cssVar.colorTextLightSolid,
  },
});

export const listStyles = stylex.create({
  add: {
    font: 'inherit',
    borderColor: 'currentcolor',
    borderRadius: cssVar.borderRadiusSM,
    borderStyle: 'none',
    borderWidth: 'medium',
    gap: 6,
    paddingInline: 8,
    transition: `color 150ms ${cssVar.motionEaseOut}, background 150ms ${cssVar.motionEaseOut}`,
    alignItems: 'center',
    backgroundColor: { 'default': 'transparent', ':hover': cssVar.colorFillTertiary },
    color: { 'default': cssVar.colorTextSecondary, ':hover': cssVar.colorText },
    cursor: 'pointer',
    display: 'inline-flex',
    fontSize: 13,
    fontWeight: 500,
    height: 28,
  },
  cell: {
    minWidth: 0,
  },
  empty: {
    gap: 4,
    paddingInline: 12,
    alignItems: 'center',
    color: cssVar.colorTextSecondary,
    display: 'flex',
    flexDirection: 'column',
    fontSize: 13,
    paddingBlockEnd: 16,
    paddingBlockStart: 20,
  },
  foot: {
    padding: 4,
  },
  head: {
    gap: 4,
    paddingInline: 4,
    backgroundColor: cssVar.colorFillQuaternary,
    borderBlockEndColor: cssVar.colorBorderSecondary,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
    display: 'grid',
  },
  remove: {
    justifySelf: 'center',
  },
  row: {
    padding: 4,
    gap: 4,
    alignItems: 'center',
    borderBlockEndColor: cssVar.colorSplit,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
    display: 'grid',
  },
  table: {
    borderColor: cssVar.colorBorderSecondary,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: cssVar.colorBgContainer,
    width: '100%',
  },
  title: {
    paddingBlock: 8,
    paddingInline: 12,
    color: cssVar.colorTextSecondary,
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
});
