import * as stylex from '@stylexjs/stylex';

import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import { placementMap } from '@/utils/placement';

// Adapted from CopilotKit Gen UI standard catalog (MIT), `standard/feedback.tsx` PopoverContent:
// an elevated panel with a hairline, `radius-lg` (14px in the playground), `shadow-md`, 12px
// padding and an 8px gap, at least 160px wide. The standard panel is absolutely positioned
// inside the trigger, so a centred one wraps at half the trigger's width (or 160px) and an
// edge-aligned one at the trigger's width.
const styles = stylex.create({
  centred: {
    maxWidth: 'max(160px, calc(var(--lobe-popover-trigger-width, 640px) / 2))',
  },
  edge: {
    maxWidth: 'max(160px, var(--lobe-popover-trigger-width, 320px))',
  },
  popup: {
    borderColor: a2ui.fg10,
    borderRadius: a2ui.radius,
    borderStyle: 'solid',
    borderWidth: 1,
    backgroundColor: a2ui.surface2,
    boxShadow: a2ui.shadowMd,
    color: a2ui.fg,
    lineHeight: 1.5,
    minWidth: 160,
  },
  viewport: {
    '--lobe-popover-viewport-inline-padding': '12px',
    'gap': 8,
    'paddingBlock': 12,
    'display': 'flex',
    'flexDirection': 'column',
  },
});

export const popoverSkin: SkinRegistry['popover'] = {
  props: { inheritFontSize: true, placement: 'bottom', standalone: true, trigger: 'click' },
  styles: ({ placement = 'top' }) => {
    const { align, side } = placementMap[placement] ?? placementMap.top;
    const centred = align === 'center' && (side === 'top' || side === 'bottom');
    return {
      popup: [styles.popup, centred ? styles.centred : styles.edge],
      viewport: styles.viewport,
    };
  },
};
