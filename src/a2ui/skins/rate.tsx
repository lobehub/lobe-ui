import * as stylex from '@stylexjs/stylex';
import { Star } from 'lucide-react';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { RateCharacterInfo } from '@/Rate/type';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/data.tsx `Rating`. Read-only.
const styles = stylex.create({
  count: {
    color: a2ui.fgMuted,
    fontSize: 11.5,
    fontVariantNumeric: 'tabular-nums',
    lineHeight: 1.5,
  },
  empty: {
    inset: 0,
    color: null,
    opacity: null,
    position: 'absolute',
  },
  emptyStar: {
    display: 'block',
    fill: a2ui.overlay8,
    stroke: a2ui.overlay12,
  },
  field: {
    gap: 6,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  fillStar: {
    display: 'block',
    fill: 'currentColor',
    stroke: 'currentColor',
  },
  label: {
    color: a2ui.fgMuted,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  root: {
    gap: 2,
    alignItems: 'center',
    display: 'flex',
  },
  row: {
    gap: 10,
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
  },
  star: {
    transition: null,
    display: 'block',
    flexShrink: 0,
    position: 'relative',
    width: 'var(--lobe-rate-size, 20px)',
  },
  value: {
    color: a2ui.fg,
    fontSize: 13,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 600,
    lineHeight: 1.5,
  },
});

const renderStar = ({ part }: RateCharacterInfo) => (
  <Star
    size="1em"
    strokeWidth={1.5}
    {...styleProps(part === 'empty' ? styles.emptyStar : styles.fillStar)}
  />
);

export const rateSkin: SkinRegistry['rate'] = {
  props: { character: renderStar, readOnly: true, showValue: true, size: 16 },
  styles: () => ({
    count: styles.count,
    empty: styles.empty,
    field: [a2uiStyles.base, styles.field],
    label: styles.label,
    root: styles.root,
    row: styles.row,
    star: styles.star,
    value: styles.value,
  }),
};
