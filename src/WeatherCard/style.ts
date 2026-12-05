import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Layout adapted from CopilotKit (MIT), `renderers/domain.tsx` WeatherCard.

const SUN = 'var(--lobe-gold-9)';
const CLOUD = 'var(--lobe-color-text-tertiary)';
const RAIN = 'var(--lobe-blue-9)';
const SNOW = 'var(--lobe-cyan-8)';
const STORM = 'var(--lobe-purple-9)';

export const tintStyles = stylex.create({
  'cloud': { color: CLOUD },
  'cloud-sun': { color: SUN },
  'drizzle': { color: RAIN },
  'fog': { color: CLOUD },
  'rain': { color: RAIN },
  'snow': { color: SNOW },
  'storm': { color: STORM },
  'sun': { color: SUN },
});

export const glowStyles = stylex.create({
  'cloud': { backgroundColor: `color-mix(in srgb, ${CLOUD} 14%, transparent)` },
  'cloud-sun': { backgroundColor: `color-mix(in srgb, ${SUN} 15%, transparent)` },
  'drizzle': { backgroundColor: `color-mix(in srgb, ${RAIN} 16%, transparent)` },
  'fog': { backgroundColor: `color-mix(in srgb, ${CLOUD} 12%, transparent)` },
  'rain': { backgroundColor: `color-mix(in srgb, ${RAIN} 20%, transparent)` },
  'snow': { backgroundColor: `color-mix(in srgb, ${SNOW} 16%, transparent)` },
  'storm': { backgroundColor: `color-mix(in srgb, ${STORM} 22%, transparent)` },
  'sun': { backgroundColor: `color-mix(in srgb, ${SUN} 22%, transparent)` },
});

export const styles = stylex.create({
  bar: {
    borderRadius: 999,
    backgroundColor: cssVar.colorFillSecondary,
    blockSize: 5,
    position: 'relative',
  },
  barFill: {
    borderRadius: 999,
    insetBlock: 0,
    backgroundImage: `linear-gradient(90deg, var(--lobe-blue-8), var(--lobe-lime-9) 55%, var(--lobe-gold-9))`,
    position: 'absolute',
  },
  card: {
    borderColor: `var(--lobe-fill-border, ${cssVar.colorFill})`,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    backgroundColor: cssVar.colorBgContainer,
    color: cssVar.colorText,
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
  },
  conditionText: {
    fontSize: cssVar.fontSizeLG,
    fontWeight: 500,
    marginBlockStart: 8,
  },
  daily: {
    paddingBlock: 8,
    paddingInline: 16,
    borderBlockStartColor: cssVar.colorBorderSecondary,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  day: {
    gap: 8,
    paddingBlock: 7,
    alignItems: 'center',
    display: 'grid',
    gridTemplateColumns: '44px 22px 34px 32px minmax(0, 1fr) 32px',
  },
  dayLabel: {
    fontSize: cssVar.fontSize,
    fontWeight: 400,
  },
  dayMax: {
    fontSize: 12.5,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
  },
  dayMin: {
    color: cssVar.colorTextSecondary,
    fontSize: 12.5,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'end',
  },
  dayPrecip: {
    color: cssVar.colorInfoText,
    fontSize: 10.5,
    fontVariantNumeric: 'tabular-nums',
  },
  detail: {
    borderRadius: cssVar.borderRadius,
    gap: 8,
    paddingBlock: 8,
    paddingInline: 10,
    alignItems: 'center',
    backgroundColor: cssVar.colorFillQuaternary,
    display: 'flex',
    minInlineSize: 0,
  },
  detailIcon: {
    color: cssVar.colorTextSecondary,
    flexShrink: 0,
  },
  detailLabel: {
    overflow: 'hidden',
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  details: {
    gap: 8,
    paddingInline: 16,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(96px, 1fr))',
    paddingBlockEnd: 16,
    position: 'relative',
  },
  detailText: {
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: 0,
  },
  detailValue: {
    fontSize: cssVar.fontSize,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  glow: {
    borderRadius: 999,
    blockSize: 256,
    filter: 'blur(64px)',
    inlineSize: 256,
    insetBlockStart: -80,
    insetInlineEnd: -64,
    pointerEvents: 'none',
    position: 'absolute',
  },
  hero: {
    gap: 16,
    paddingBlock: '16px',
    paddingInline: 20,
    alignItems: 'flex-start',
    display: 'flex',
    justifyContent: 'space-between',
    position: 'relative',
  },
  heroText: {
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: 0,
  },
  hour: {
    borderRadius: cssVar.borderRadius,
    flex: '1',
    gap: 6,
    paddingBlock: 8,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: 52,
  },
  hourCurrent: {
    backgroundColor: cssVar.colorFillTertiary,
  },
  hourLabel: {
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
  },
  hourLabelCurrent: {
    color: cssVar.colorText,
    fontWeight: 500,
  },
  hourly: {
    paddingBlock: 12,
    paddingInline: 8,
    borderBlockStartColor: cssVar.colorBorderSecondary,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
    position: 'relative',
  },
  hourPrecip: {
    blockSize: 12,
    color: cssVar.colorInfoText,
    fontSize: 10,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: '12px',
  },
  hourPrecipHidden: {
    opacity: 0,
  },
  hours: {
    gap: 2,
    paddingInline: 8,
    display: 'flex',
    scrollbarWidth: 'none',
    overflowX: 'auto',
  },
  hourTemp: {
    fontSize: cssVar.fontSize,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
  },
  location: {
    gap: 4,
    alignItems: 'center',
    color: cssVar.colorTextSecondary,
    display: 'flex',
    fontSize: cssVar.fontSize,
    fontWeight: 400,
    minInlineSize: 0,
  },
  locationIcon: {
    flexShrink: 0,
  },
  range: {
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
    fontVariantNumeric: 'tabular-nums',
    marginBlockStart: 2,
    whiteSpace: 'pre',
  },
  root: {
    overflow: 'hidden',
    inlineSize: '100%',
    minInlineSize: 0,
    position: 'relative',
  },
  temp: {
    fontSize: 56,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    letterSpacing: '-0.02em',
    lineHeight: 0.95,
  },
  tempRow: {
    alignItems: 'flex-start',
    display: 'flex',
    marginBlockStart: 6,
  },
  truncate: {
    overflow: 'hidden',
    minInlineSize: 0,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  unit: {
    color: cssVar.colorTextSecondary,
    fontSize: 20,
    fontWeight: 500,
    marginBlockStart: 6,
  },
});
