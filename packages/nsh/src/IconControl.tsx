import { reduceMotion, signal } from 'nsh';
import { Button } from 'nsh/base';

import { Icon } from './Icon';
import { focusRing, getToken, softEase, transition } from './theme';

// Inline controls in alerts, tags and dialogs have their own hit targets and
// state styles. Their accessible names do not create a second floating overlay.
export function IconControl(props: {
  kind: 'alert' | 'dialog' | 'tag';
  icon: string;
  label: string;
  size: number;
  blockSize?: number;
  onClick: () => void;
}) {
  const over = signal(false);
  const modal = props.kind === 'dialog';
  const alert = props.kind === 'alert';
  return (
    <Button
      accessibilityLabel={props.label}
      activeStyle={alert && !reduceMotion() ? { transform: [{ scale: 0.96 }] } : undefined}
      focusVisibleStyle={focusRing()}
      hitSlop={alert ? 4 : props.kind === 'tag' ? 3 : 0}
      hoverStyle={{
        backgroundColor: modal
          ? getToken().fillSecondary
          : alert
            ? getToken().fillTertiary
            : undefined,
        transform: modal && !reduceMotion() ? [{ scale: 1.04 }] : undefined,
      }}
      style={{
        ...transition('background-color, transform', 160),
        ...(modal && { transitionTimingFunction: softEase }),
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        flexShrink: 0,
        borderRadius: modal ? 12 : getToken().radiusSM,
        height: props.blockSize ?? 32,
        width: props.blockSize ?? 32,
      }}
      onMouseEnter={() => over.set(true)}
      onMouseLeave={() => over.set(false)}
      onPress={props.onClick}
    >
      <Icon
        color={over() ? getToken().text : getToken().muted}
        icon={props.icon}
        size={props.size}
      />
    </Button>
  );
}
