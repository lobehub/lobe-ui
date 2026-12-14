import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import { a2uiToneSoft } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

import { a2uiCard } from './surface';

const up = ':is([data-direction="up"])';
const down = ':is([data-direction="down"])';
const danger = ':is([data-tone="danger"])';
const success = ':is([data-tone="success"])';
const warning = ':is([data-tone="warning"])';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/data.tsx` (`Stat`, `StatGroup`,
// `KpiValue`, `Delta`).
const styles = stylex.create({
  caption: {
    display: '-webkit-box',
    overflow: 'hidden',
    color: a2ui.fgMuted80,
    fontSize: 11,
    lineHeight: 1.375,
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2,
  },
  chart: {
    marginBlockStart: 0,
  },
  delta: {
    flex: 'none',
    gap: 2,
    alignItems: 'flex-start',
    display: 'inline-flex',
    color: {
      default: a2ui.fgMuted,
      [up]: 'var(--lobe-color-success-text)',
      [down]: 'var(--lobe-color-error-text)',
    },
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.25,
    minInlineSize: 0,
  },
  deltaIcon: {
    marginBlockStart: 1,
  },
  figure: {
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.1,
    maxInlineSize: '100%',
    minInlineSize: 0,
    whiteSpace: 'nowrap',
  },
  figurePhrase: {
    overflowWrap: 'normal',
    whiteSpace: 'normal',
    wordBreak: 'keep-all',
  },
  head: {
    blockSize: null,
  },
  label: {
    overflow: 'hidden',
    color: a2ui.fgMuted,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: null,
    minInlineSize: 0,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  mark: {
    borderRadius: 8,
  },
  markTile: {
    borderColor: a2ui.overlay8,
    backgroundColor: a2ui.overlay4,
    color: a2ui.fgMuted,
  },
  value: {
    overflow: null,
    display: 'flex',
    color: {
      default: null,
      [danger]: 'var(--lobe-color-error-text)',
      [success]: 'var(--lobe-color-success-text)',
      [warning]: 'var(--lobe-color-warning-text)',
    },
    maxInlineSize: '100%',
    minInlineSize: 0,
    textOverflow: null,
  },
  statCell: {
    containerType: 'inline-size',
    columnGap: 8,
    rowGap: 4,
    paddingBlock: 14,
    paddingInline: 16,
    alignContent: 'flex-start',
    alignItems: 'baseline',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statFoot: {
    display: 'contents',
  },
  statLine: {
    flexBasis: '100%',
  },
  statLineAfter: {
    marginBlockStart: 4,
  },
  statLineBefore: {
    marginBlockEnd: 4,
  },
  statRoot: {
    flex: '1',
    inlineSize: '100%',
    minInlineSize: 0,
  },
  stripCell: {
    containerType: 'inline-size',
    gap: 6,
    paddingBlock: 14,
    paddingInline: 16,
    backgroundColor: a2ui.surface,
    boxShadow: null,
  },
  stripFoot: {
    gap: 6,
    alignItems: 'stretch',
    flexDirection: 'column',
  },
  stripRoot: {
    inlineSize: '100%',
    minInlineSize: 0,
  },
  stripFrame: {
    borderRadius: null,
  },
  stripGrid: {
    gap: 1,
    backgroundColor: a2ui.line,
    inlineSize: null,
    marginBlockEnd: null,
  },
  stripGridAuto: {
    gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))',
  },
});

const textOf = (node: ReactNode) =>
  typeof node === 'number'
    ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(node)
    : typeof node === 'string'
      ? node
      : undefined;

const fitFigure = (max: number) => {
  const FitFigure = (value: ReactNode) => {
    const text = textOf(value);
    if (text === undefined)
      return <span {...styleProps(styles.figure, undefined, { fontSize: max })}>{value}</span>;
    const longest = Math.max(1, ...text.split(/\s+/).map((w) => w.length));
    const phrase = text.includes(' ') && text.length > 14;
    const fit = (100 / (0.62 * Math.max(phrase ? longest + 2 : text.length, 4))).toFixed(2);
    return (
      <span
        {...styleProps([styles.figure, phrase && styles.figurePhrase], undefined, {
          fontSize: `clamp(14px, ${fit}cqi, ${phrase ? Math.min(max, 18) : max}px)`,
        })}
      >
        {text}
      </span>
    );
  };
  return FitFigure;
};

const stripFigure = fitFigure(22);
const statFigure = fitFigure(26);

const TONE = { danger: 'negative', success: 'positive', warning: 'warning' } as const;

const metricSlots = {
  delta: styles.delta,
  deltaIcon: styles.deltaIcon,
  head: styles.head,
  hint: styles.caption,
  label: styles.label,
  value: styles.value,
};

export const metricStripSkin: SkinRegistry['metricStrip'] = {
  props: { deltaIcon: true, inferDirection: true, valueRender: stripFigure },
  styles: ({ columns }) => ({
    ...metricSlots,
    card: a2uiCard,
    cell: styles.stripCell,
    chart: styles.chart,
    foot: styles.stripFoot,
    frame: styles.stripFrame,
    grid: [styles.stripGrid, !(columns !== undefined && columns > 0) && styles.stripGridAuto],
    mark: [styles.mark, styles.markTile],
    root: styles.stripRoot,
  }),
};

export const statCardSkin: SkinRegistry['statCard'] = {
  props: { deltaIcon: true, inferDirection: true, valueRender: statFigure },
  styles: ({ valueTone }) => ({
    ...metricSlots,
    cell: styles.statCell,
    chart: [styles.chart, styles.statLine, styles.statLineAfter],
    foot: styles.statFoot,
    head: [styles.head, styles.statLine, styles.statLineBefore],
    hint: [styles.caption, styles.statLine, styles.statLineAfter],
    mark: [styles.mark, valueTone ? a2uiToneSoft[TONE[valueTone]] : styles.markTile],
    root: [a2uiCard, styles.statRoot],
  }),
};
