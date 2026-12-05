import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/data.tsx` Agenda.
const styles = stylex.create({
  day: {
    paddingBlock: 14,
    borderBlockStartColor: a2ui.line,
  },
  dayNumber: {
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: '-0.025em',
  },
  empty: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
  },
  eventTitle: {
    color: null,
    fontSize: 13,
  },
  header: {
    borderBlockEndColor: a2ui.line,
  },
  location: {
    color: a2ui.fgMuted,
    fontSize: 11,
  },
  meta: {
    color: a2ui.fgMuted,
    fontSize: 11.5,
  },
  month: {
    color: a2ui.fgMuted,
    fontSize: 11,
  },
  root: {
    fontSize: null,
  },
  time: {
    color: a2ui.fgMuted,
    fontSize: 11.5,
    fontWeight: 500,
  },
});

export const agendaSkin: SkinRegistry['agenda'] = {
  styles: () => ({
    day: styles.day,
    dayNumber: styles.dayNumber,
    description: styles.meta,
    empty: styles.empty,
    event: a2uiStyles.well,
    eventTitle: styles.eventTitle,
    header: styles.header,
    location: styles.location,
    month: styles.month,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    speaker: styles.meta,
    time: styles.time,
    title: a2uiStyles.title,
    weekday: a2uiStyles.label,
  }),
};
