import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/inputs.tsx` Combobox (an outline
// shadcn `Button` trigger and a cmdk `Command` in a `Popover`), shadcn `components/ui/command.tsx`
// and `components/ui/popover.tsx`.
const styles = stylex.create({
  empty: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
  },
  item: {
    borderRadius: 6,
    backgroundColor: { 'default': null, ':is([data-active])': a2ui.muted },
    fontSize: 13,
    lineHeight: 1.4286,
  },
  label: {
    color: a2ui.fg90,
    fontSize: 12.5,
  },
  popup: {
    borderRadius: 10,
    backgroundColor: a2ui.surface2,
    boxShadow: `${a2ui.shadowMd}, 0 0 0 1px ${a2ui.fg10}`,
    fontSize: 14,
    lineHeight: 1.4286,
  },
  root: {
    gap: 6,
  },
  search: {
    borderColor: a2ui.overlay5,
    borderRadius: 10,
    backgroundColor: a2ui.overlay5,
  },
  searchInput: {
    fontSize: 13,
  },
  trigger: {
    borderColor: a2ui.input,
    borderRadius: 10,
    gap: 6,
    paddingInline: 10,
    backgroundColor: { 'default': 'transparent', ':hover:not(:disabled)': a2ui.muted },
    boxShadow: { 'default': null, ':focus-visible': `0 0 0 3px ${a2ui.ring}` },
    color: a2ui.fg,
    fontFamily: null,
    fontSize: 13,
    height: 34,
  },
  value: {
    color: { 'default': null, ':is([data-placeholder])': a2ui.fgMuted },
  },
});

export const comboboxSkin: SkinRegistry['combobox'] = {
  styles: () => ({
    empty: styles.empty,
    item: styles.item,
    label: styles.label,
    popup: [a2uiStyles.base, styles.popup],
    root: [a2uiStyles.base, styles.root],
    search: styles.search,
    searchInput: styles.searchInput,
    trigger: styles.trigger,
    value: styles.value,
  }),
};
