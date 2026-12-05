import * as stylex from '@stylexjs/stylex';

import { domainStyles } from '@/a2ui/internal/domain';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { profileCardClasses } from '@/ProfileCard/stable';
import type { SkinRegistry } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/domain.tsx` ProfileCard.
const styles = stylex.create({
  avatar: {
    backgroundColor: 'var(--lobe-purple-fill-secondary)',
    boxShadow: `0 0 0 4px ${a2ui.surface}`,
    color: 'var(--lobe-purple-active)',
  },
  banner: {
    backgroundColor: null,
    backgroundImage: `radial-gradient(circle at 80% -20%, color-mix(in srgb, ${cssVar.colorTextLightSolid} 18%, transparent), transparent 55%), linear-gradient(120deg, color-mix(in srgb, var(--lobe-purple-6), var(--lobe-geekblue-6)), var(--lobe-blue-4) 55%, color-mix(in srgb, var(--lobe-geekblue-3), var(--lobe-color-bg-elevated)))`,
  },
  bio: {
    color: a2ui.fg80,
    fontSize: 13,
    lineHeight: 1.625,
  },
  contact: {
    fontSize: 12.5,
  },
  contactIcon: {
    borderRadius: 6,
  },
  location: {
    fontSize: 11.5,
  },
  name: {
    color: null,
    fontSize: 16,
    letterSpacing: '-0.025em',
  },
  role: {
    fontSize: 12.5,
  },
  root: {
    fontSize: null,
  },
  stat: {
    backgroundColor: a2ui.surface,
  },
  statLabel: {
    color: a2ui.fgMuted,
    fontSize: 11,
  },
  stats: {
    borderColor: a2ui.line,
    borderRadius: 10,
    borderStyle: 'solid',
    borderWidth: 1,
    gap: 1,
    backgroundColor: a2ui.line,
  },
  statValue: {
    fontSize: 15,
    letterSpacing: '-0.025em',
  },
});

export const profileCardSkin: SkinRegistry['profileCard'] = {
  props: {
    tagRender: (tag) => (
      <span {...styleProps(domainStyles.chip, profileCardClasses('tag'))}>{tag}</span>
    ),
  },
  styles: () => ({
    avatar: styles.avatar,
    banner: styles.banner,
    bio: styles.bio,
    contact: styles.contact,
    contactIcon: styles.contactIcon,
    location: styles.location,
    name: styles.name,
    role: styles.role,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    stat: styles.stat,
    statLabel: styles.statLabel,
    stats: styles.stats,
    statValue: styles.statValue,
  }),
};
