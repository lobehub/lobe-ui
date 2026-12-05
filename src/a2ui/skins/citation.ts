import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` Citation.
const styles = stylex.create({
  card: {
    borderColor: a2ui.line,
    borderRadius: a2ui.radius,
    backgroundColor: a2ui.surface2,
    boxShadow: a2ui.shadowMd,
    color: a2ui.fg,
    fontFamily: a2ui.fontFamily,
    fontSize: null,
    lineHeight: 1.5,
  },
  link: {
    color: a2ui.info,
    fontSize: '0.75em',
    lineHeight: 1.333,
  },
  marker: {
    borderRadius: 9999,
    paddingInline: 6,
    backgroundColor: { 'default': a2ui.secondary, ':hover': a2ui.overlay8 },
    color: a2ui.fgMuted,
    fontFamily: null,
    fontSize: '0.75em',
  },
  snippet: {
    color: a2ui.fgMuted,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
  source: {
    color: a2ui.fgMuted,
    fontSize: '0.75em',
    lineHeight: 1.333,
  },
  title: {
    color: a2ui.fg,
    fontSize: '0.875em',
    lineHeight: 1.429,
  },
});

export const citationSkin: SkinRegistry['citation'] = {
  styles: () => ({
    card: styles.card,
    link: styles.link,
    marker: styles.marker,
    root: a2uiStyles.base,
    snippet: styles.snippet,
    source: styles.source,
    title: styles.title,
  }),
};
