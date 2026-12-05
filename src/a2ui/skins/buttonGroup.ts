import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/inputs.tsx` ButtonGroup and `Field`.
const enabledHover = ':hover:not(:disabled)';
const checked = ':is([data-checked])';
const checkedHover = ':is([data-checked]):hover:not(:disabled)';

const styles = stylex.create({
  field: {
    gap: 6,
  },
  group: {
    padding: 2,
    borderColor: a2ui.lineStrong,
    borderRadius: 10,
    borderStyle: 'solid',
    borderWidth: 1,
    backgroundColor: a2ui.overlay2,
  },
  item: {
    borderRadius: 8,
    paddingInline: 8,
    backgroundColor: {
      default: 'transparent',
      [enabledHover]: a2ui.muted,
      [checked]: a2ui.surface2,
      [checkedHover]: a2ui.surface2,
    },
    boxShadow: {
      'default': null,
      ':focus-visible': `0 0 0 3px ${a2ui.ring}`,
      [checked]: a2ui.shadowXs,
    },
    color: { default: a2ui.fgMuted, [enabledHover]: a2ui.fg, [checked]: a2ui.fg },
    fontSize: 12.5,
    fontWeight: 500,
  },
  label: {
    color: a2ui.fg90,
    fontSize: 12.5,
  },
});

export const buttonGroupSkin: SkinRegistry['buttonGroup'] = {
  styles: () => ({
    field: [a2uiStyles.base, styles.field],
    group: styles.group,
    item: styles.item,
    label: styles.label,
  }),
};
