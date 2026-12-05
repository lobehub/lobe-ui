import * as stylex from '@stylexjs/stylex';

import { a2uiFieldStyles } from '@/a2ui/internal/standardField';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT): `SegmentedControl` (`segmentStyle`
// at size lg, pill): a 2px-padded well of 32px segments; the chosen one is a raised surface.
const pressed = ':is([data-pressed])';

const styles = stylex.create({
  hidden: {
    display: 'none',
  },
  item: {
    font: 'inherit',
    borderRadius: 9999,
    borderStyle: 'none',
    borderWidth: 0,
    gap: 6,
    margin: 0,
    paddingBlock: 0,
    paddingInline: 12,
    outlineColor: { 'default': null, ':focus-visible': a2ui.info },
    outlineOffset: { 'default': null, ':focus-visible': 1 },
    outlineStyle: { 'default': null, ':focus-visible': 'solid' },
    outlineWidth: { 'default': null, ':focus-visible': 2 },
    transition: null,
    alignItems: 'center',
    animationName: null,
    backgroundColor: { default: 'transparent', [pressed]: a2ui.surface },
    boxShadow: { default: null, [pressed]: a2ui.shadowXs },
    color: { default: a2ui.fgMuted, [pressed]: a2ui.fg },
    cursor: { 'default': 'pointer', ':is([data-disabled])': 'not-allowed' },
    display: 'inline-flex',
    flexShrink: null,
    fontSize: '0.875em',
    fontWeight: 500,
    justifyContent: 'center',
    lineHeight: 1.5,
    transform: null,
    whiteSpace: null,
    height: null,
    minHeight: 32,
  },
  root: {
    borderRadius: 9999,
    borderStyle: 'none',
    borderWidth: 0,
    gap: 2,
    padding: 2,
    alignItems: null,
    alignSelf: null,
    backgroundColor: a2ui.secondary,
    boxShadow: null,
    boxSizing: 'border-box',
    display: 'inline-flex',
    maxWidth: '100%',
  },
  rootBlock: {
    display: 'flex',
    width: '100%',
  },
  rootDisabled: {
    opacity: 0.5,
  },
});

export const segmentedSkin: SkinRegistry['segmented'] = {
  styles: ({ block, disabled }) => ({
    field: [a2uiStyles.base, a2uiFieldStyles.base, a2uiFieldStyles.field],
    indicator: styles.hidden,
    item: styles.item,
    label: a2uiFieldStyles.label,
    root: [
      a2uiStyles.base,
      a2uiFieldStyles.base,
      styles.root,
      block && styles.rootBlock,
      disabled && styles.rootDisabled,
    ],
  }),
};
