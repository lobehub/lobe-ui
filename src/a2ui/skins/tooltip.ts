import * as stylex from '@stylexjs/stylex';

import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI standard catalog (MIT), `standard/text.tsx` Tooltip: an inverted
// panel, 4px 8px padding, `radius-sm` (6px), `shadow-md`, `xs` text (0.75em / 1.333 of the text
// around the trigger), at most 240px wide.
const styles = stylex.create({
  popup: {
    borderRadius: 6,
    backgroundColor: a2ui.inverted,
    boxShadow: a2ui.shadowMd,
    color: a2ui.onInverted,
    fontSize: 'calc(var(--lobe-tooltip-font-size, 16px) * 0.75)',
    lineHeight: 1.333,
  },
  viewport: {
    '--lobe-tooltip-viewport-inline-padding': '8px',
    'paddingBlock': 4,
    'maxWidth': 240,
  },
});

export const tooltipSkin: SkinRegistry['tooltip'] = {
  props: ({ mouseEnterDelay, mouseLeaveDelay }) => ({
    closeDelay: mouseLeaveDelay === undefined ? 0 : undefined,
    inheritFontSize: true,
    openDelay: mouseEnterDelay === undefined ? 0 : undefined,
    standalone: true,
  }),
  styles: () => ({ popup: styles.popup, viewport: styles.viewport }),
};
