import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { formatA2uiNumber } from '@/a2ui/internal/utils';
import type { DescriptionsItem } from '@/Descriptions/type';
import type { SkinRegistry } from '@/styles/skin';

const NARROW = '@container (min-width: 16rem)';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/data.tsx `KeyValueList`.
const styles = stylex.create({
  card: {
    containerType: 'inline-size',
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
    width: '100%',
  },
  cols2: {
    gridTemplateColumns: {
      'default': null,
      '@container (min-width: 28rem)': 'repeat(2, minmax(0, 1fr))',
    },
  },
  cols3: {
    gridTemplateColumns: {
      'default': null,
      '@container (min-width: 28rem)': 'repeat(2, minmax(0, 1fr))',
      '@container (min-width: 42rem)': 'repeat(3, minmax(0, 1fr))',
    },
  },
  extra: {
    flex: null,
  },
  header: {
    gap: 12,
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    marginBlockEnd: 0,
    minWidth: 0,
  },
  hint: {
    overflowWrap: 'normal',
    color: a2ui.fgMuted80,
    fontSize: 11,
    fontVariantNumeric: 'normal',
    fontWeight: 400,
    lineHeight: 1.5,
  },
  label: {
    gridColumn: null,
    margin: 0,
    minWidth: 0,
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.5,
    whiteSpace: null,
  },
  list: {
    columnGap: 24,
    display: 'grid',
    gridTemplateColumns: null,
    margin: 0,
    minWidth: 0,
    fontSize: null,
    lineHeight: null,
    rowGap: 0,
  },
  row: {
    borderBottomColor: { 'default': a2ui.line, ':last-child': 'transparent' },
    borderBottomStyle: { 'default': 'dashed', ':last-child': 'none' },
    borderBottomWidth: { 'default': 1, ':last-child': 0 },
    gap: { default: 2, [NARROW]: 16 },
    alignItems: { default: null, [NARROW]: 'baseline' },
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [NARROW]: 'minmax(0, auto) minmax(0, 1fr)',
    },
    minWidth: 0,
    paddingBlock: 8,
  },
  /**
   * A value is inline markdown: text, `code`, punctuation. It has to stay in one line box and
   * read left to right — a flex column here turned every inline node into its own right-aligned
   * line, so "沿用项目标的 `SKHYNIXUSDT`；官方盘口接口 `GET /fapi/v1/depth`，取 20 档。" broke into
   * six lines with the punctuation hanging at the start of a line.
   */
  value: {
    gridColumn: null,
    margin: 0,
    minWidth: 0,
    overflowWrap: 'break-word',
    color: a2ui.fg,
    fontSize: 13,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    lineHeight: 1.5,
    textAlign: 'start',
  },
  /** Numbers keep the playground's right alignment; prose reads better flush left. */
  valueNumber: {
    display: 'block',
    textAlign: { default: 'start', [NARROW]: 'end' },
  },
});

const renderValue = ({ children }: DescriptionsItem) =>
  typeof children === 'number' ? (
    <span {...stylex.props(styles.valueNumber)}>{formatA2uiNumber(children)}</span>
  ) : (
    children
  );

export const descriptionsSkin: SkinRegistry['descriptions'] = {
  props: { colon: false, valueRender: renderValue },
  styles: ({ column = 1 }) => {
    const cols = Math.min(3, Math.max(1, Math.round(column)));
    return {
      content: styles.value,
      extra: styles.extra,
      header: styles.header,
      hint: styles.hint,
      item: styles.row,
      label: styles.label,
      list: [styles.list, cols === 2 && styles.cols2, cols === 3 && styles.cols3],
      root: [a2uiStyles.base, a2uiStyles.card, styles.card],
      title: a2uiStyles.title,
    };
  },
};
