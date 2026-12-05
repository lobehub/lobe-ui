import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `CheckBox` and the `.a2ui-std-check`
// rules of the standard stylesheet: a 20px box (round by default), filled with the accent and a
// 14px check when checked.
const checked = ':is([data-checked], [data-indeterminate])';
const disabled = ':is([data-disabled])';

const styles = stylex.create({
  box: {
    margin: 0,
    padding: 0,
    borderColor: { default: a2ui.lineStrong, [checked]: `var(--lobe-checkbox-bg, ${a2ui.accent})` },
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    outlineColor: { 'default': null, ':focus-visible': a2ui.info },
    outlineOffset: { 'default': null, ':focus-visible': 1 },
    outlineStyle: { 'default': null, ':focus-visible': 'solid' },
    outlineWidth: { 'default': null, ':focus-visible': 2 },
    transition: null,
    alignItems: 'center',
    animationName: null,
    backgroundColor: {
      default: a2ui.surface2,
      [checked]: `var(--lobe-checkbox-bg, ${a2ui.accent})`,
    },
    boxSizing: 'border-box',
    color: a2ui.primaryFg,
    cursor: { default: 'pointer', [disabled]: 'not-allowed' },
    display: 'inline-flex',
    flexShrink: 0,
    justifyContent: 'center',
    opacity: null,
    height: 20,
    width: 20,
  },
  boxSquare: {
    borderRadius: 6,
  },
  icon: {
    transform: null,
    height: 14,
    width: 14,
  },
  label: {
    gap: 8,
    alignItems: 'center',
    color: a2ui.fg,
    cursor: { 'default': 'pointer', ':has([data-disabled])': 'not-allowed' },
    display: 'inline-flex',
    fontSize: '1em',
    lineHeight: 1.625,
    opacity: { 'default': null, ':has([data-disabled])': 0.5 },
    userSelect: 'none',
  },
  standalone: {
    opacity: { default: null, [disabled]: 0.5 },
  },
});

export const checkboxSkin: SkinRegistry['checkbox'] = {
  props: { shape: 'circle' },
  styles: ({ children, shape }) => ({
    checkbox: [styles.box, shape === 'square' && styles.boxSquare, !children && styles.standalone],
    icon: styles.icon,
    wrapper: [a2uiStyles.base, styles.label],
  }),
};
