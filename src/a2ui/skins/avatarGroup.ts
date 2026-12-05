import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): renderers/data.tsx `AvatarGroup`, renderers.css tint.
const styles = stylex.create({
  avatar: {
    borderStyle: 'none',
    borderWidth: 0,
    // The playground's ring takes the text colour (ink) on avatars.
    boxShadow: `0 0 0 2px ${a2ui.fg}`,
    transform: { 'default': null, ':hover': 'translateY(-2px)' },
    transition: 'transform 150ms cubic-bezier(0.4, 0, 0.2, 1)',
    zIndex: { 'default': null, ':hover': 10 },
  },
  content: {
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  count: {
    borderStyle: 'none',
    borderWidth: 0,
    boxShadow: `0 0 0 2px ${a2ui.surface}`,
    backgroundColor: a2ui.muted,
  },
  countContent: {
    color: a2ui.fgMuted,
    fontVariantNumeric: 'tabular-nums',
  },
  label: {
    color: a2ui.fgMuted,
    fontSize: 12.5,
    lineHeight: 1.5,
    marginInlineStart: 12,
  },
  root: {
    minWidth: 0,
  },
});

export const avatarGroupSkin: SkinRegistry['avatarGroup'] = {
  props: { fallbackVariant: 'initials', gap: -6, shape: 'circle', size: 32 },
  styles: () => ({
    avatar: styles.avatar,
    avatarContent: styles.content,
    count: styles.count,
    countContent: [styles.content, styles.countContent],
    label: styles.label,
    root: [a2uiStyles.base, styles.root],
  }),
};
