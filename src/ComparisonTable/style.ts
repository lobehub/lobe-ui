import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

const fillBorder = `var(--lobe-fill-border, ${cssVar.colorFill})`;

// Adapted from CopilotKit (MIT), `ComparisonTable` in `renderers/data.tsx`.
export const styles = stylex.create({
  cell: {
    paddingBlock: 12,
    paddingInline: 16,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'center',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  check: {
    borderRadius: 999,
    placeItems: 'center',
    backgroundColor: 'transparent',
    color: cssVar.colorSuccess,
    display: 'inline-grid',
    verticalAlign: 'middle',
    height: 20,
    width: 20,
  },
  cross: {
    color: cssVar.colorTextQuaternary,
    display: 'inline',
    verticalAlign: 'middle',
  },
  empty: {
    color: `color-mix(in oklab, ${cssVar.colorTextSecondary} 40%, transparent)`,
  },
  feature: {
    paddingBlock: 12,
    paddingInline: 16,
    color: cssVar.colorText,
    fontSize: cssVar.fontSize,
    textAlign: 'start',
    verticalAlign: 'middle',
    whiteSpace: 'normal',
  },
  featureHead: {
    paddingBlock: 12,
    paddingInline: 16,
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
    fontWeight: 400,
    textAlign: 'start',
    verticalAlign: 'bottom',
    whiteSpace: 'nowrap',
  },
  header: {
    paddingInline: 16,
    paddingBlockEnd: 12,
    paddingBlockStart: 14,
    minWidth: 0,
  },
  highlight: {
    backgroundColor: cssVar.colorFillQuaternary,
  },
  highlightHead: {
    backgroundColor: cssVar.colorFillQuaternary,
    boxShadow: `inset 0 2px 0 ${cssVar.colorPrimary}`,
  },
  optionHead: {
    paddingBlock: 12,
    paddingInline: 16,
    color: cssVar.colorText,
    fontWeight: 500,
    textAlign: 'center',
    verticalAlign: 'bottom',
    whiteSpace: 'nowrap',
  },
  optionInner: {
    gap: 4,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
  },
  optionName: {
    color: cssVar.colorText,
    fontSize: cssVar.fontSize,
    fontWeight: 500,
  },
  root: {
    borderColor: fillBorder,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: cssVar.colorBgContainer,
    color: cssVar.colorText,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
    minWidth: 0,
    width: '100%',
  },
  row: {
    transition: 'background-color 150ms',
    backgroundColor: { 'default': null, ':hover': cssVar.colorFillQuaternary },
    borderBlockEndColor: fillBorder,
    borderBlockEndStyle: { 'default': 'solid', ':last-child': 'none' },
    borderBlockEndWidth: 1,
  },
  headRow: {
    borderBlockEndColor: fillBorder,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
  },
  scroll: {
    position: 'relative',
    scrollbarWidth: 'thin',
    overflowX: 'auto',
    width: '100%',
  },
  fadeBoth: {
    maskImage:
      'linear-gradient(to right, transparent, #000 36px, #000 calc(100% - 36px), transparent)',
  },
  fadeLeft: {
    maskImage: 'linear-gradient(to left, #000 calc(100% - 36px), transparent)',
  },
  fadeRight: {
    maskImage: 'linear-gradient(to right, #000 calc(100% - 36px), transparent)',
  },
  table: {
    borderCollapse: 'collapse',
    borderSpacing: 0,
    fontSize: 13,
    width: '100%',
  },
  tableRuled: {
    borderBlockStartColor: fillBorder,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
  },
  title: {
    margin: 0,
    overflow: 'hidden',
    color: cssVar.colorTextHeading,
    fontSize: cssVar.fontSize,
    fontWeight: 500,
    letterSpacing: 'normal',
    lineHeight: 1.5,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  value: {
    color: cssVar.colorText,
    fontSize: cssVar.fontSize,
  },
});
