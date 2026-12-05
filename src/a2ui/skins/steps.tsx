import * as stylex from '@stylexjs/stylex';
import { Check, X } from 'lucide-react';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { StepIndicatorInfo } from '@/Steps/type';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

const finish = ':is([data-status="finish"])';
const processing = ':is([data-status="process"])';
const failed = ':is([data-status="error"])';
const waiting = ':is([data-status="wait"])';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/data.tsx `Timeline`.
const styles = stylex.create({
  connector: {
    backgroundColor: {
      default: a2ui.lineStrong,
      [finish]: `color-mix(in oklch, ${a2ui.positive} 45%, transparent)`,
    },
    insetBlockEnd: -2,
    insetBlockStart: 24,
    insetInlineStart: 9.5,
  },
  description: {
    margin: 0,
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.625,
  },
  dotCurrent: {
    borderRadius: 999,
    height: 6,
    width: 6,
    backgroundColor: a2ui.accent,
  },
  dotUpcoming: {
    borderRadius: 999,
    height: 6,
    width: 6,
    backgroundColor: a2ui.fgMuted40,
  },
  body: {
    paddingBlockEnd: { 'default': 0, ':is(:not(:last-child) > *)': 18 },
  },
  head: {
    gap: 12,
    alignItems: 'baseline',
  },
  item: {
    columnGap: 14,
    paddingBlockEnd: 0,
  },
  marker: {
    borderColor: {
      default: a2ui.lineStrong,
      [processing]: a2ui.accent,
      [finish]: 'transparent',
      [failed]: 'transparent',
    },
    borderRadius: 999,
    borderStyle: 'solid',
    borderWidth: 1,
    position: 'relative',
    zIndex: 1,
    display: 'grid',
    placeItems: 'center',
    backgroundColor: {
      default: a2ui.surface,
      [processing]: `color-mix(in oklch, ${a2ui.accent} 16%, transparent)`,
      [finish]: `color-mix(in oklch, ${a2ui.positive} 18%, transparent)`,
      [failed]: `color-mix(in oklch, ${a2ui.negative} 18%, transparent)`,
    },
    boxShadow: {
      default: null,
      [processing]: `0 0 0 4px color-mix(in oklch, ${a2ui.accent} 12%, transparent)`,
    },
    color: {
      default: a2ui.fgMuted,
      [processing]: a2ui.accent,
      [finish]: a2ui.positive,
      [failed]: a2ui.negative,
    },
    fontSize: 'inherit',
    fontWeight: 'inherit',
    height: 20,
    marginTop: 2,
    width: 20,
  },
  root: {
    margin: 0,
    paddingBlock: 16,
    paddingInline: 16,
    width: '100%',
  },
  time: {
    color: a2ui.fgMuted,
    fontSize: 11,
    lineHeight: 1.5,
  },
  title: {
    overflow: 'hidden',
    color: { default: a2ui.fg, [waiting]: a2ui.fg65 },
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.5,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});

const renderMarker = ({ status }: StepIndicatorInfo) => {
  if (status === 'finish') return <Check size={12} strokeWidth={2.75} />;
  if (status === 'error') return <X size={12} strokeWidth={2.75} />;
  return <span {...styleProps(status === 'process' ? styles.dotCurrent : styles.dotUpcoming)} />;
};

export const stepsSkin: SkinRegistry['steps'] = {
  props: ({ current, items, orientation }) =>
    orientation === 'horizontal'
      ? {}
      : {
          indicatorRender: renderMarker,
          orientation: 'vertical',
          ...(current === undefined ? { current: items.length } : {}),
        },
  styles: ({ orientation }) =>
    orientation === 'horizontal'
      ? {}
      : {
          body: styles.body,
          connector: styles.connector,
          description: styles.description,
          head: styles.head,
          indicator: styles.marker,
          item: styles.item,
          root: [a2uiStyles.base, a2uiStyles.card, styles.root],
          time: styles.time,
          title: styles.title,
        },
};
