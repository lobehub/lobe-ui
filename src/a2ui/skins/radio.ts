import * as stylex from '@stylexjs/stylex';

import { a2uiFieldStyles } from '@/a2ui/internal/standardField';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `Radio`, `RadioGroup`
// (`radioOptionStyle`) and the `.a2ui-std-check[type=radio]` rules of the standard stylesheet:
// a 20px circle that becomes a 6px accent ring when checked.
const checked = ':is([data-checked])';
const disabledOption = ':has([data-disabled])';

const styles = stylex.create({
  description: {
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
  dot: {
    margin: 0,
    padding: 0,
    borderColor: { default: a2ui.lineStrong, [checked]: `var(--lobe-radio-bg, ${a2ui.accent})` },
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: { default: 1, [checked]: 6 },
    outlineColor: { 'default': null, ':focus-visible': a2ui.info },
    outlineOffset: { 'default': null, ':focus-visible': 1 },
    outlineStyle: { 'default': null, ':focus-visible': 'solid' },
    outlineWidth: { 'default': null, ':focus-visible': 2 },
    transition: null,
    animationName: null,
    backgroundColor: a2ui.surface2,
    boxSizing: 'border-box',
    cursor: { 'default': 'pointer', ':is([data-disabled])': 'not-allowed' },
    flexShrink: 0,
    opacity: null,
    height: 20,
    width: 20,
  },
  group: {
    margin: 0,
    padding: 0,
    minWidth: 0,
  },
  hidden: {
    display: 'none',
  },
  legend: {
    marginBottom: 4,
  },
  option: {
    gap: 8,
    alignItems: 'center',
    color: a2ui.fg,
    cursor: { default: 'pointer', [disabledOption]: 'not-allowed' },
    display: 'inline-flex',
    fontSize: '1em',
    lineHeight: 1.625,
    opacity: { default: null, [disabledOption]: 0.5 },
    userSelect: null,
  },
  optionCards: {
    borderRadius: a2ui.radius,
  },
});

export const radioSkin: SkinRegistry['radio'] = {
  styles: () => ({
    indicator: styles.hidden,
    radio: styles.dot,
    wrapper: [a2uiStyles.base, styles.option],
  }),
};

export const radioGroupSkin: SkinRegistry['radioGroup'] = {
  styles: ({ optionVariant }) => ({
    description: styles.description,
    item: optionVariant === 'cards' && styles.optionCards,
    label: [a2uiFieldStyles.label, styles.legend],
    root: [a2uiStyles.base, a2uiFieldStyles.base, styles.group],
  }),
};
