import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import progressMessages from '@/i18n/resources/en/progress';
import { useTranslation } from '@/i18n/useTranslation';
import type { ProgressStatus } from '@/Progress/type';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/data.tsx `Progress`, `RadialProgress`, `Ring`.
const styles = stylex.create({
  bar: {
    borderRadius: null,
    flex: 'none',
    animationName: null,
    backgroundImage: null,
    backgroundSize: null,
  },
  caption: {
    color: a2ui.fgMuted80,
    fontSize: 11,
    lineHeight: 1.5,
  },
  card: {
    gap: 16,
    alignItems: 'center',
    display: 'flex',
    justifyContent: null,
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
    width: '100%',
  },
  label: {
    overflow: 'hidden',
    minWidth: 0,
    color: a2ui.fg90,
    fontSize: 12.5,
    fontWeight: 500,
    lineHeight: 1.5,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  lineRoot: {
    gap: 8,
    minWidth: 0,
  },
  meta: {
    minWidth: 0,
    color: null,
    fontSize: null,
  },
  ringBar: {
    fill: 'none',
    transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)',
  },
  ringGlow: (color: string) => ({
    filter: `drop-shadow(0 0 6px color-mix(in oklch, ${color} 35%, transparent))`,
    stroke: color,
  }),
  ringTrack: {
    stroke: a2ui.lineStrong,
  },
  ringValue: {
    color: a2ui.fg,
    fontSize: 17,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 600,
    letterSpacing: '-0.025em',
    lineHeight: 1.5,
    whiteSpace: null,
  },
  side: {
    gap: 4,
  },
  sideCaption: {
    color: a2ui.fgMuted,
    fontSize: 11,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1.5,
  },
  sideLabel: {
    overflow: 'hidden',
    color: a2ui.fg,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.5,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  track: {
    alignItems: 'center',
    display: 'flex',
    height: 6,
    width: '100%',
    backgroundColor: a2ui.overlay7,
  },
  value: {
    flexShrink: 0,
    color: a2ui.fgMuted,
    fontFamily: null,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
  },
});

const toneColor: Record<ProgressStatus, string> = {
  active: a2ui.info,
  exception: a2ui.negative,
  normal: a2ui.accent,
  success: a2ui.positive,
};

const toneBar = stylex.create({
  active: { backgroundColor: a2ui.info },
  exception: { backgroundColor: a2ui.negative },
  normal: { backgroundColor: a2ui.accent },
  success: { backgroundColor: a2ui.positive },
});

const RING_DIAMETER = 76;
const RING_STROKE = 7;

const roundPercent = (percent: number) => `${Math.round(percent)}%`;

const RingCaption = ({ percent }: { percent: number }) => {
  const { t } = useTranslation(progressMessages);
  return t('progress.ofTotal')
    .replace('{value}', String(Math.round(Math.min(100, Math.max(0, percent)))))
    .replace('{total}', '100');
};

export const progressSkin: SkinRegistry['progress'] = {
  props: ({ percent, size, type }) =>
    type === 'circle'
      ? {
          caption: <RingCaption percent={percent} />,
          format: roundPercent,
          showStatusIcon: false,
          size: RING_DIAMETER,
          strokeWidth:
            typeof size === 'number'
              ? Math.max(2, Math.round((size * RING_STROKE) / RING_DIAMETER))
              : RING_STROKE,
        }
      : { format: roundPercent, showStatusIcon: false },
  styles: ({ status = 'normal', strokeColor, type, variant = 'line' }) => {
    if (type === 'circle')
      return {
        bar: [styles.ringBar, styles.ringGlow(strokeColor ?? toneColor[status])],
        caption: styles.sideCaption,
        info: styles.ringValue,
        label: styles.sideLabel,
        meta: styles.side,
        root: [a2uiStyles.base, a2uiStyles.card, styles.card],
        track: styles.ringTrack,
      };
    if (variant !== 'line') return {};
    return {
      bar: [styles.bar, toneBar[status]],
      caption: styles.caption,
      info: styles.value,
      label: styles.label,
      meta: styles.meta,
      root: [a2uiStyles.base, styles.lineRoot],
      track: styles.track,
    };
  },
};
