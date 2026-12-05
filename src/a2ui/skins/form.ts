import * as stylex from '@stylexjs/stylex';

import { a2uiFieldStyles, a2uiStandardButtonStyles } from '@/a2ui/internal/standardField';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `Form` (a column 16px apart),
// `Field` (label over control) and a `Row` of `Button`s at the end for the submit row.
const styles = stylex.create({
  extra: {
    color: a2ui.fgMuted,
    fontSize: '0.8125em',
    lineHeight: 1.4,
  },
  required: {
    marginInlineStart: 2,
  },
});

const plainSlots = {
  extra: styles.extra,
  field: a2uiFieldStyles.field,
  label: a2uiFieldStyles.label,
  required: styles.required,
  reset: [a2uiStandardButtonStyles.root, a2uiStandardButtonStyles.default],
  root: [a2uiStyles.base, a2uiFieldStyles.base],
  submit: [a2uiStandardButtonStyles.root, a2uiStandardButtonStyles.primary],
};

const noSlots = {};

export const formSkin: SkinRegistry['form'] = {
  props: { variant: 'plain' },
  styles: ({ variant }) => (variant === 'plain' ? plainSlots : noSlots),
};
