import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { ListExtraRenderInfo } from '@/List/type';
import type { SkinRegistry } from '@/styles/skin';

const disabled = ':is([data-disabled])';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/data.tsx` List, ListItem
// and ItemBody. Sizes are in em: like the official list, it takes the font size of the text
// around it.
const styles = stylex.create({
  body: {
    gap: null,
  },
  children: {
    alignItems: 'flex-start',
  },
  connector: {
    borderRadius: 0,
    borderInlineStartColor: a2ui.line,
    paddingInlineStart: 12,
  },
  description: {
    overflow: null,
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    fontWeight: null,
    lineHeight: 1.429,
    textOverflow: null,
    whiteSpace: null,
  },
  divider: {
    backgroundColor: a2ui.line,
  },
  extra: {
    color: null,
    fontSize: null,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    textAlign: 'end',
  },
  head: {
    color: a2ui.fg,
    fontSize: '1em',
    lineHeight: 1.625,
  },
  horizontal: {
    gap: 12,
  },
  item: {
    borderRadius: 4,
    gap: 8,
    paddingBlock: 0,
    paddingInline: 0,
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
    color: 'inherit',
    fontSize: null,
    opacity: { default: null, [disabled]: 0.5 },
    minHeight: null,
  },
  label: {
    overflow: null,
    textOverflow: null,
    whiteSpace: null,
    minWidth: null,
  },
  marker: {
    paddingTop: 2,
    color: a2ui.fgMuted,
    minWidth: 20,
  },
  root: {
    gap: 4,
  },
});

const renderExtra = ({ interactive, item }: ListExtraRenderInfo) =>
  interactive ? null : (item.value ?? item.extra);

export const listSkin: SkinRegistry['list'] = {
  props: {
    extraPlacement: 'label',
    extraRender: renderExtra,
    interactive: 'auto',
    marker: 'bullet',
  },
  styles: ({ connector, direction }) => ({
    body: styles.body,
    children: styles.children,
    description: styles.description,
    divider: styles.divider,
    extra: styles.extra,
    head: styles.head,
    item: [styles.item, connector === 'solid' && styles.connector],
    label: styles.label,
    marker: styles.marker,
    root: [a2uiStyles.base, styles.root, direction === 'horizontal' && styles.horizontal],
  }),
};
