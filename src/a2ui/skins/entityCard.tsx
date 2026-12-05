import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { entityCardClasses } from '@/EntityCard/stable';
import type { SkinRegistry } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` EntityCard,
// Stars and CardButton. Sizes are in em there: the card takes the font size of the text around it.
const styles = stylex.create({
  badge: {
    borderRadius: 9999,
    flex: 'none',
    paddingBlock: 1,
    paddingInline: 8,
    fontSize: '0.75em',
    fontWeight: 500,
    lineHeight: 1.333,
  },
  body: {
    paddingBlock: 12,
    paddingInline: 12,
  },
  button: {
    font: 'inherit',
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingBlock: 6,
    paddingInline: 12,
    textDecoration: 'none',
    cursor: 'pointer',
    fontSize: '0.875em',
    fontWeight: 500,
    lineHeight: 1.429,
    textAlign: 'start',
  },
  card: {
    borderColor: a2ui.line,
    borderRadius: 16,
    backgroundColor: a2ui.surface,
    fontSize: null,
  },
  description: {
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
  meta: {
    color: a2ui.fg,
    fontSize: '0.875em',
    fontWeight: 500,
    lineHeight: 1.429,
    marginTop: 2,
  },
  rating: {
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
  subtitle: {
    color: a2ui.fgMuted,
    fontSize: '0.75em',
    lineHeight: 1.333,
  },
  title: {
    color: a2ui.fg,
    fontSize: '1em',
    fontWeight: 500,
    lineHeight: 1.625,
  },
});

const buttonStyles = stylex.create({
  ghost: {
    borderColor: 'transparent',
    backgroundColor: { 'default': 'transparent', ':hover': a2ui.overlay5 },
    color: a2ui.fg,
  },
  outline: {
    borderColor: a2ui.line,
    backgroundColor: { 'default': 'transparent', ':hover': a2ui.overlay5 },
    color: a2ui.fg,
  },
  soft: {
    borderColor: 'transparent',
    backgroundColor: { 'default': a2ui.secondary, ':hover': a2ui.overlay8 },
    color: a2ui.fg,
  },
  solid: {
    borderColor: 'transparent',
    backgroundColor: {
      'default': a2ui.primary,
      ':hover': `color-mix(in srgb, ${a2ui.primary} 88%, transparent)`,
    },
    color: a2ui.primaryFg,
  },
});

const badgeTones = stylex.create({
  danger: {
    backgroundColor: cssVar.colorErrorFillTertiary,
    color: 'var(--lobe-color-error-text)',
  },
  default: {
    backgroundColor: a2ui.secondary,
    color: a2ui.fg,
  },
  discovery: {
    backgroundColor: 'var(--lobe-purple-fill-tertiary)',
    color: 'var(--lobe-purple-active)',
  },
  info: {
    backgroundColor: cssVar.colorInfoFillTertiary,
    color: 'var(--lobe-color-info-text)',
  },
  secondary: {
    backgroundColor: 'transparent',
    color: a2ui.fgMuted,
  },
  success: {
    backgroundColor: cssVar.colorSuccessFillTertiary,
    color: 'var(--lobe-color-success-text)',
  },
  warning: {
    backgroundColor: cssVar.colorWarningFillTertiary,
    color: 'var(--lobe-color-warning-text)',
  },
});

export const entityCardSkin: SkinRegistry['entityCard'] = {
  props: {
    actionRender: (action, { onClick, variant }) => (
      <button
        type="button"
        {...styleProps([styles.button, buttonStyles[variant]], entityCardClasses('action'))}
        onClick={onClick}
      >
        {action.label}
      </button>
    ),
    badgeRender: ({ color, label }) => (
      <span
        data-tone={color}
        {...styleProps([styles.badge, badgeTones[color]], entityCardClasses('badge'))}
      >
        {label}
      </span>
    ),
  },
  styles: () => ({
    body: styles.body,
    description: styles.description,
    meta: styles.meta,
    rating: styles.rating,
    root: [a2uiStyles.base, styles.card],
    subtitle: styles.subtitle,
    title: styles.title,
  }),
};
