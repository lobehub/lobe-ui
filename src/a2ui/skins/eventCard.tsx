import * as stylex from '@stylexjs/stylex';

import A2uiButton from '@/a2ui/internal/A2uiButton';
import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { eventCardClasses } from '@/EventCard/stable';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/domain.tsx` EventCard.
const styles = stylex.create({
  attendees: {
    color: a2ui.fgMuted,
    fontSize: 12,
  },
  date: {
    borderColor: a2ui.lineStrong,
    borderRadius: 12,
    backgroundColor: a2ui.surface,
    // The playground's surface-2: the card surface under a faint fill wash.
    backgroundImage: `linear-gradient(${a2ui.overlay4}, ${a2ui.overlay4})`,
    boxShadow: '0 6px 18px -6px var(--lobe-color-bg-mask)',
  },
  description: {
    color: a2ui.fg80,
    fontSize: 13,
    lineHeight: 1.625,
  },
  footer: {
    borderBlockStartColor: a2ui.line,
  },
  meta: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
  },
  month: {
    backgroundColor: a2ui.accent,
    color: a2ui.onSolid,
    fontWeight: 600,
  },
  root: {
    fontSize: null,
  },
  title: {
    color: null,
    fontSize: 15,
    letterSpacing: '-0.025em',
  },
});

export const eventCardSkin: SkinRegistry['eventCard'] = {
  props: {
    actionRender: ({ label, onClick }) => (
      <A2uiButton
        className={eventCardClasses('action')}
        style={{ fontSize: 12.5, height: 32, paddingInline: 16 }}
        tone="primary"
        onClick={onClick}
      >
        {label}
      </A2uiButton>
    ),
    tagRender: (tag) => (
      <span {...styleProps(domainStyles.chip, eventCardClasses('tag'))}>{tag}</span>
    ),
  },
  styles: () => ({
    attendees: styles.attendees,
    date: styles.date,
    description: styles.description,
    footer: styles.footer,
    meta: styles.meta,
    month: styles.month,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    title: styles.title,
  }),
};
