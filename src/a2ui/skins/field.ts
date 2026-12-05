import * as stylex from '@stylexjs/stylex';

import { a2uiFieldStyles } from '@/a2ui/internal/standardField';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `TextField` and `TextArea`
// (`controlStyle`).
const invalid = ":has([data-invalid], [aria-invalid='true'])";
const disabled = ':is([data-disabled], :has(input:disabled, textarea:disabled))';

const styles = stylex.create({
  root: {
    gap: 8,
    alignItems: 'center',
    borderColor: { default: a2ui.input, [invalid]: cssVar.colorError },
    boxShadow: null,
    cursor: { default: 'text', [disabled]: 'not-allowed' },
    display: 'flex',
    opacity: { default: null, [disabled]: 0.5 },
    transition: null,
  },
  textarea: {
    borderRadius: 8,
    paddingBlock: 9,
    alignItems: 'stretch',
    position: 'relative',
    height: 'auto',
  },
  textareaControl: {
    lineHeight: 1.5,
    resize: 'vertical',
  },
  textareaControlFixed: {
    resize: 'none',
  },
});

const control = [
  a2uiStyles.base,
  a2uiFieldStyles.base,
  a2uiFieldStyles.control,
  a2uiFieldStyles.controlFocusWithin,
  styles.root,
];

const field = [a2uiStyles.base, a2uiFieldStyles.base, a2uiFieldStyles.field];

export const inputSkin: SkinRegistry['input'] = {
  props: { variant: 'outlined' },
  styles: () => ({
    field,
    input: a2uiFieldStyles.placeholder,
    label: a2uiFieldStyles.label,
    root: control,
  }),
};

export const textAreaSkin: SkinRegistry['textArea'] = {
  props: ({ autoSize, rows }) => ({
    variant: 'outlined',
    ...(autoSize || rows !== undefined ? {} : { rows: 3 }),
  }),
  styles: ({ autoSize }) => ({
    field,
    input: [
      a2uiFieldStyles.placeholder,
      styles.textareaControl,
      !!autoSize && styles.textareaControlFixed,
    ],
    label: a2uiFieldStyles.label,
    root: [control, styles.textarea],
  }),
};
