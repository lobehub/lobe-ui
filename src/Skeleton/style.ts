import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

const sweep = stylex.keyframes({
  '0%': { translate: '-100% 0' },
  '100%': { translate: '100% 0' },
});

const fade = stylex.keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.5 },
});

export const styles = stylex.create({
  avatar: {
    flex: 'none',
    height: 40,
    width: 40,
  },
  avatarCircle: {
    borderRadius: '50%',
  },
  bar: {
    borderRadius: cssVar.borderRadiusSM,
    flex: '1',
    minWidth: 0,
  },
  base: {
    borderRadius: cssVar.borderRadius,
    overflow: 'hidden',
    backgroundColor: cssVar.colorFillContent,
    position: 'relative',
    userSelect: 'none',
    height: '1em',
    width: '100%',
  },
  body: {
    flex: '1',
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    paddingBlockStart: 4,
    minWidth: 0,
  },
  card: {
    padding: 16,
    gap: 12,
    display: 'flex',
  },
  cardAvatar: {
    borderRadius: '50%',
    flex: 'none',
    height: 40,
    width: 40,
  },
  chart: {
    padding: 16,
    gap: 8,
    alignItems: 'flex-end',
    display: 'flex',
    height: 192,
  },
  fade: {
    animationDuration: '1.6s',
    animationIterationCount: 'infinite',
    animationName: { default: fade, [reducedMotion]: 'none' },
    animationTimingFunction: 'ease-in-out',
    willChange: 'opacity',
  },
  surface: {
    borderColor: `var(--lobe-fill-border, ${cssVar.colorFill})`,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    boxSizing: 'border-box',
    width: '100%',
  },
  sweep: {
    '::after': {
      inset: 0,
      animationDuration: '1.4s',
      animationIterationCount: 'infinite',
      animationName: sweep,
      animationTimingFunction: 'ease',
      backgroundImage: `linear-gradient(90deg, transparent 0%, ${cssVar.colorFill} 50%, transparent 100%)`,
      content: "''",
      display: { default: null, [reducedMotion]: 'none' },
      pointerEvents: 'none',
      position: 'absolute',
      willChange: 'transform',
    },
  },
  line: {
    borderRadius: cssVar.borderRadiusSM,
    flex: 'none',
    height: 12,
  },
  lines: {
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  row: {
    marginBlock: `round(calc(${cssVar.fontSize} * 0.15), 1px)`,
    height: `round(calc(${cssVar.fontSize} * 1.3), 1px)`,
  },
  rowFlush: {
    marginBlock: 0,
  },
  rowShort: {
    width: '66%',
  },
  text: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
});
