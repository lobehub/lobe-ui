import * as stylex from '@stylexjs/stylex';
import { Inbox } from 'lucide-react';

import A2uiButton from '@/a2ui/internal/A2uiButton';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { EmptyActionConfig } from '@/Empty/type';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/feedback.tsx` EmptyState.
const styles = stylex.create({
  description: {
    maxWidth: 384,
  },
  icon: {
    borderColor: a2ui.line,
    borderRadius: 999,
    borderStyle: 'solid',
    borderWidth: 1,
    alignItems: 'center',
    backgroundColor: a2ui.overlay4,
    color: a2ui.fgMuted,
    display: 'grid',
    justifyContent: 'center',
    marginBottom: 4,
    height: 40,
    width: 40,
  },
  root: {
    borderColor: a2ui.overlay12,
    borderRadius: a2ui.radius,
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: 8,
    paddingBlock: 32,
    paddingInline: 24,
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    textAlign: 'center',
    width: '100%',
  },
  title: {
    marginBottom: 0,
    marginTop: 0,
  },
});

const renderAction = ({ disabled, label, onClick }: EmptyActionConfig) => (
  <A2uiButton disabled={disabled} tone="primary" onClick={onClick}>
    {label}
  </A2uiButton>
);

export const emptySkin: SkinRegistry['empty'] = {
  props: {
    actionRender: renderAction,
    descriptionProps: { color: a2ui.fgMuted, fontSize: 12.5, lineHeight: 1.625 },
    icon: Inbox,
    iconSize: 18,
    titleProps: { color: 'inherit', fontSize: 14, weight: 600 },
  },
  styles: ({ emoji, image }) => ({
    cover: !image && !emoji && styles.icon,
    description: styles.description,
    root: [a2uiStyles.base, styles.root],
    title: styles.title,
  }),
};
