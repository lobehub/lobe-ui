import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

// iOS keeps `:hover` on the last tapped row.
const touchHover = {
  'default': 'transparent',
  ':active': cssVar.colorFillTertiary,
  ':hover': { 'default': 'transparent', '@media (hover: hover)': cssVar.colorFillTertiary },
} as const;

export const sheetStyles = stylex.create({
  caption: {
    paddingInline: 16,
    paddingBlockEnd: 4,
    paddingBlockStart: 12,
  },
  footerButton: {
    flex: '1',
  },
  footerConfirm: {
    flex: '2',
    fontVariantNumeric: 'tabular-nums',
  },
  headerButton: {
    'padding': 0,
    'borderColor': 'currentcolor',
    'borderRadius': cssVar.borderRadiusSM,
    'borderStyle': 'none',
    'borderWidth': 0,
    'font': 'inherit',
    'gap': 4,
    'alignItems': 'center',
    'backgroundColor': 'transparent',
    'color': cssVar.colorTextTertiary,
    'cursor': 'pointer',
    'display': 'inline-flex',
    'flex': 'none',
    'fontVariantNumeric': 'tabular-nums',
    'justifyContent': 'center',
    'position': 'relative',
    'height': 24,
    'minWidth': 24,
    '::after': {
      content: '""',
      insetBlock: -10,
      insetInline: -8,
      position: 'absolute',
    },
  },
  headerButtonActive: {
    color: cssVar.colorPrimary,
  },
  headerPlain: {
    borderColor: 'currentcolor',
    borderStyle: 'none',
    borderWidth: 0,
    font: 'inherit',
    marginBlock: -10,
    overflow: 'hidden',
    paddingBlock: 10,
    paddingInline: 0,
    backgroundColor: 'transparent',
    color: 'inherit',
    cursor: 'pointer',
    textAlign: 'start',
    textOverflow: 'ellipsis',
    minWidth: 0,
  },
  headerTitle: {
    cursor: 'pointer',
    marginBlock: -10,
    overflow: 'hidden',
    paddingBlock: 10,
    textOverflow: 'ellipsis',
  },
  item: {
    backgroundColor: touchHover,
    borderRadius: 0,
    paddingBlock: 0,
    paddingInline: 0,
  },
  itemLabel: {
    alignItems: 'center',
    display: 'flex',
    fontSize: 15,
    paddingBlock: 12,
    paddingInline: 16,
    width: '100%',
  },
  list: {
    padding: 0,
    maxHeight: 'none',
    paddingBlockEnd: 8,
  },
  option: {
    borderColor: 'currentcolor',
    borderStyle: 'none',
    borderWidth: 0,
    fontFamily: 'inherit',
    gap: 12,
    alignItems: 'center',
    backgroundColor: touchHover,
    color: cssVar.colorText,
    cursor: 'pointer',
    display: 'flex',
    fontSize: 15,
    minHeight: 48,
    outline: 'none',
    paddingBlock: 0,
    paddingInline: 16,
    textAlign: 'start',
    width: '100%',
  },
  optionLabel: {
    flex: '1',
  },
  optionIcon: {
    color: cssVar.colorTextSecondary,
  },
  search: {
    borderBlockEndWidth: 0,
    paddingBlock: 4,
    paddingInline: 16,
  },
  sectionTitle: {
    color: cssVar.colorTextSecondary,
    fontSize: 12,
    lineHeight: '18px',
    paddingBlockEnd: 4,
    paddingBlockStart: 12,
    paddingInline: 16,
  },
});
