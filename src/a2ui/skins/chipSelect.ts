import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/inputs.tsx` ChipSelect (a shadcn
// `ToggleGroup type="multiple"`) and its `Field` wrapper.
const checked = ':is([data-checked])';

const styles = stylex.create({
  chip: {
    borderColor: { default: a2ui.overlay12, [checked]: a2ui.accent50 },
    borderRadius: 9999,
    paddingInline: 12,
    backgroundColor: {
      'default': a2ui.overlay2,
      ':hover:not(:disabled):not([data-checked])': a2ui.overlay5,
      [checked]: a2ui.accent14,
    },
    color: { default: a2ui.fg80, [checked]: a2ui.accent },
    fontSize: 12.5,
    fontWeight: 500,
  },
  count: {
    color: a2ui.fgMuted,
    fontSize: 11,
  },
  label: {
    color: a2ui.fg90,
    fontSize: 12.5,
  },
  root: {
    gap: 6,
  },
});

export const chipSelectSkin: SkinRegistry['chipSelect'] = {
  styles: () => ({
    chip: styles.chip,
    count: styles.count,
    label: styles.label,
    root: [a2uiStyles.base, styles.root],
  }),
};
