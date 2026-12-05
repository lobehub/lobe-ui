import * as stylex from '@stylexjs/stylex';
import { AlertTriangle, CircleCheck, CircleX, Info } from 'lucide-react';

import A2uiButton from '@/a2ui/internal/A2uiButton';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { AlertActionConfig, AlertType } from '@/Alert/type';
import type { SkinRegistry } from '@/styles/skin';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/feedback.tsx` Alert and Callout.
const typeIcons = {
  error: CircleX,
  info: Info,
  secondary: Info,
  success: CircleCheck,
  warning: AlertTriangle,
} satisfies Record<AlertType, typeof Info>;

const styles = stylex.create({
  action: {
    alignItems: null,
    alignSelf: 'center',
    marginBlockStart: null,
    marginInlineStart: 'auto',
    order: null,
    minHeight: null,
    width: null,
  },
  alert: {
    borderRadius: 12,
    borderStyle: 'solid',
    borderWidth: 1,
    gap: 12,
    paddingBlock: 12,
    paddingInline: 14,
    alignItems: null,
    boxShadow: null,
    flexWrap: null,
    fontSize: null,
    minWidth: 0,
    maxWidth: null,
  },
  alertContent: {
    flex: null,
    display: null,
    flexDirection: null,
  },
  alertIcon: {
    alignItems: null,
    alignSelf: 'flex-start',
    display: 'flex',
    flex: 'none',
    justifyContent: null,
    marginTop: 2,
    height: 16,
  },
  callout: {
    borderColor: 'var(--lobe-color-fill-secondary)',
    borderRadius: a2ui.radius,
    borderStyle: 'solid',
    borderWidth: 1,
    alignItems: null,
    backgroundColor: null,
    boxShadow: null,
    fontSize: null,
    minWidth: 0,
    overflow: 'hidden',
    position: 'relative',
    maxWidth: null,
  },
  calloutContent: {
    display: null,
    flexDirection: null,
  },
  calloutIcon: {
    borderRadius: 10,
    color: a2ui.calloutIcon,
    display: 'grid',
    flex: 'none',
    fontSize: 15,
  },
  calloutText: {
    color: a2ui.fg80,
    fontSize: 12.5,
    lineHeight: 1.625,
    overflowWrap: null,
    textWrap: null,
  },
  calloutTitle: {
    fontSize: 13,
    fontWeight: 600,
    lineHeight: null,
    overflowWrap: null,
    textWrap: null,
  },
  message: {
    marginTop: 2,
    color: null,
    fontSize: 12.5,
    lineHeight: 1.625,
    opacity: 0.8,
    overflowWrap: null,
    textWrap: null,
  },
  title: {
    fontSize: 13,
    fontWeight: 600,
    lineHeight: 1.375,
    overflowWrap: null,
    textWrap: null,
  },
});

const tone = stylex.create({
  error: {
    borderColor: `color-mix(in oklab, ${a2ui.alertErrorBase} 25%, transparent)`,
    backgroundColor: `color-mix(in oklab, ${a2ui.alertErrorBase} 7%, transparent)`,
    color: a2ui.alertErrorText,
  },
  info: {
    borderColor: `color-mix(in oklab, ${a2ui.alertInfoBase} 20%, transparent)`,
    backgroundColor: `color-mix(in oklab, ${a2ui.alertInfoBase} 6%, transparent)`,
    color: a2ui.alertInfoText,
  },
  secondary: {
    borderColor: a2ui.lineStrong,
    backgroundColor: a2ui.overlay4,
    color: a2ui.fg,
  },
  success: {
    borderColor: `color-mix(in oklab, ${a2ui.alertSuccessBase} 20%, transparent)`,
    backgroundColor: `color-mix(in oklab, ${a2ui.alertSuccessBase} 6%, transparent)`,
    color: a2ui.alertSuccessText,
  },
  warning: {
    borderColor: `color-mix(in oklab, ${a2ui.alertWarningBase} 25%, transparent)`,
    backgroundColor: `color-mix(in oklab, ${a2ui.alertWarningBase} 7%, transparent)`,
    color: a2ui.alertWarningText,
  },
});

const iconTone = stylex.create({
  error: { color: a2ui.alertErrorIcon },
  info: { color: a2ui.alertInfoIcon },
  secondary: { color: a2ui.fgMuted },
  success: { color: a2ui.alertSuccessIcon },
  warning: { color: a2ui.alertWarningIcon },
});

const iconProps = { size: 16 };

const renderAction = ({ disabled, label, onClick }: AlertActionConfig) => (
  <A2uiButton disabled={disabled} onClick={onClick}>
    {label}
  </A2uiButton>
);

export const alertSkin: SkinRegistry['alert'] = {
  props: ({ type = 'info', variant }) => ({
    actionRender: renderAction,
    icon: variant === 'callout' ? undefined : typeIcons[type],
    iconProps,
  }),
  styles: ({ type = 'info', variant }) =>
    variant === 'callout'
      ? {
          action: styles.action,
          content: styles.calloutContent,
          description: styles.calloutText,
          icon: styles.calloutIcon,
          root: [a2uiStyles.base, styles.callout],
          title: styles.calloutTitle,
        }
      : {
          action: styles.action,
          content: styles.alertContent,
          description: styles.message,
          icon: [styles.alertIcon, iconTone[type]],
          root: [a2uiStyles.base, styles.alert, tone[type]],
          title: styles.title,
        },
};
