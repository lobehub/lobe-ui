import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/layout.tsx` Accordion and the shadcn
// accordion it is built on.
const styles = stylex.create({
  action: {
    paddingInlineEnd: 16,
  },
  content: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.625,
    paddingBlockEnd: 10,
    paddingBlockStart: 0,
  },
  header: {
    borderRadius: null,
    marginInline: null,
    transition: null,
    alignItems: null,
    backgroundColor: null,
    position: null,
  },
  indicator: {
    color: a2ui.fgMuted,
    pointerEvents: 'none',
  },
  item: {
    paddingInline: 16,
    borderBlockEndColor: a2ui.line,
    borderBlockEndStyle: { 'default': 'solid', ':last-child': 'none' },
    borderBlockEndWidth: { 'default': 1, ':last-child': 0 },
  },
  root: {
    minWidth: 0,
  },
  trigger: {
    borderColor: { 'default': 'transparent', ':focus-visible': a2ui.ring },
    borderRadius: 10,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingBlock: 10,
    paddingInline: 0,
    alignItems: 'flex-start',
    boxShadow: { 'default': null, ':focus-visible': `0 0 0 3px ${a2ui.ring}` },
    color: a2ui.fg,
    fontSize: 13,
    fontWeight: 500,
    justifyContent: 'space-between',
    lineHeight: 1.5,
    opacity: { 'default': null, ':is([data-disabled])': 0.5 },
  },
});

export const accordionSkin: SkinRegistry['accordion'] = {
  props: { indicatorPlacement: 'end' },
  styles: () => ({
    action: styles.action,
    content: styles.content,
    header: styles.header,
    indicator: styles.indicator,
    item: styles.item,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    trigger: styles.trigger,
  }),
};
