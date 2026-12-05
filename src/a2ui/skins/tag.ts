import * as stylex from '@stylexjs/stylex';

import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import { toA2uiTone } from '@/a2ui/internal/utils';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `TagList` and the table `Badge`.
const styles = stylex.create({
  large: {
    borderRadius: 9,
    paddingInline: 10,
    fontSize: 13,
    height: 28,
  },
  middle: {
    borderRadius: 8,
    paddingInline: 8,
    fontSize: 12,
    height: 24,
  },
  root: {
    borderStyle: 'solid',
    borderWidth: 1,
    gap: 4,
    paddingBlock: 2,
    fontWeight: 400,
    maxWidth: '100%',
  },
  round: {
    borderRadius: 999,
    fontWeight: 500,
  },
  small: {
    borderRadius: 7,
    paddingInline: 8,
    fontSize: 11,
    height: 20,
  },
  text: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  tint: (color: string) => ({
    backgroundColor: `color-mix(in oklch, ${color} 13%, transparent)`,
    borderColor: `color-mix(in oklch, ${color} 24%, transparent)`,
    color,
  }),
});

export const tagSkin: SkinRegistry['tag'] = {
  styles: ({ color, shape, size = 'middle' }) => ({
    root: [
      a2uiStyles.base,
      styles.root,
      color?.startsWith('#') ? styles.tint(color) : a2uiToneSoft[toA2uiTone(color)],
      styles[size],
      shape === 'round' && styles.round,
    ],
    text: styles.text,
  }),
};
