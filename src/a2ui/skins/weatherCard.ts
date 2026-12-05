import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/domain.tsx` WeatherCard.
const styles = stylex.create({
  condition: {
    fontSize: 14,
  },
  dayLabel: {
    fontSize: 13,
    fontWeight: 500,
  },
  detailLabel: {
    color: a2ui.fgMuted,
    fontSize: 10.5,
  },
  detailValue: {
    fontSize: 13,
  },
  hour: {
    borderRadius: 10,
    boxShadow: {
      'default': null,
      ':is([data-current])': `0 0 0 1px ${a2ui.line}`,
    },
  },
  hourLabel: {
    fontSize: 11,
  },
  heroIcon: {
    filter: `drop-shadow(0 6px 18px color-mix(in srgb, ${cssVar.colorText} 14%, transparent))`,
    flexShrink: 0,
  },
  location: {
    fontSize: 12.5,
    fontWeight: 500,
  },
  locationIcon: {
    height: 12,
    width: 12,
  },
  range: {
    fontSize: 12,
  },
  root: {
    fontSize: null,
  },
  temp: {
    fontWeight: 600,
    letterSpacing: '-0.04em',
  },
});

export const weatherCardSkin: SkinRegistry['weatherCard'] = {
  props: { glow: true },
  styles: () => ({
    condition: styles.condition,
    dayLabel: styles.dayLabel,
    detail: a2uiStyles.well,
    detailLabel: styles.detailLabel,
    detailValue: styles.detailValue,
    heroIcon: styles.heroIcon,
    hour: styles.hour,
    hourLabel: styles.hourLabel,
    hourTemp: styles.detailValue,
    location: styles.location,
    locationIcon: styles.locationIcon,
    range: styles.range,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    temp: styles.temp,
  }),
};
