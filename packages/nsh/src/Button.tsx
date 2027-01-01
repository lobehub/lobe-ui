import {
  computed,
  createAnimatedValue,
  effect,
  inputModality,
  type JSX,
  reduceMotion,
  signal,
  split,
  View,
  type ViewRef,
} from 'nsh';
import {
  Button as BaseButton,
  type ButtonProps as BaseButtonProps,
  Menu,
  MenuItem,
  MenuSeparator,
  Tooltip as BaseTooltip,
} from 'nsh/base';

import { Icon, IconSlot } from './Icon';
import { InlineText } from './InlineText';
import { label } from './labels';
import { Flexbox, type FlexboxProps, Text } from './layout';
import { Ellipsis, LoaderCircle } from './lucide';
import {
  backgroundClass,
  type ControlSize,
  dropdownHidden,
  focusRing,
  focusTarget,
  getToken,
  macDesktop,
  metrics,
  popupShadow,
  softEase,
  textBaseline,
  tooltipControl,
  tooltipExit,
  tooltipHidden,
  tooltipStyle,
  transition,
} from './theme';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'dashed' | 'ghost' | 'text' | 'link' | 'destructive';
export interface ButtonProps extends Omit<BaseButtonProps, 'busy' | 'children'> {
  block?: boolean;
  children?: string | number;
  danger?: boolean;
  icon?: JSX.Element;
  iconPosition?: 'start' | 'end';
  loading?: boolean;
  onClick?: () => void;
  shape?: 'default' | 'circle' | 'round';
  size?: ControlSize;
  variant?: ButtonVariant;
}

export function Spin(props: { color?: string; size?: number }) {
  return (
    <View role="status" style={{ width: props.size ?? 20, height: props.size ?? 20 }}>
      <Icon
        spin
        color={props.color ?? getToken().secondary}
        icon={LoaderCircle}
        size={props.size ?? 20}
      />
    </View>
  );
}

function appearance(variant: ButtonVariant = 'outline', danger = false) {
  const t = getToken();
  const b = t.button;
  if (variant === 'primary' || variant === 'destructive') {
    const destructive = danger || variant === 'destructive';
    return {
      active: destructive ? b.dangerActive : t.primaryActive,
      background: destructive ? t.error.base : t.primary,
      border: 'transparent',
      color: t.background,
      hover: destructive ? b.dangerHover : t.primaryHover,
      inline: false,
    };
  }

  const outlined = variant === 'outline' || variant === 'dashed';
  const inline = variant === 'text' || variant === 'link';
  const secondary = variant === 'secondary';
  const text = variant === 'link' ? t.primary : variant === 'text' ? t.secondary : t.text;
  const hover = outlined ? b.outlineHover : t.fillSecondary;
  const active = outlined ? b.outlineActive : t.fill;
  const dangerHover = outlined
    ? b.dangerOutlinedHover
    : secondary
      ? b.dangerFillHover
      : b.dangerGhostHover;
  const dangerActive = outlined
    ? b.dangerOutlinedActive
    : secondary
      ? b.dangerFillActive
      : b.dangerGhostActive;
  return {
    active: inline ? undefined : danger ? dangerActive : active,
    background: outlined
      ? t.outlined
      : secondary
        ? danger
          ? b.dangerFill
          : t.fillTertiary
        : 'transparent',
    border: outlined ? (danger ? b.dangerBorder : t.fill) : 'transparent',
    borderHover: outlined ? (danger ? b.dangerBorderHover : b.borderHover) : undefined,
    color: danger ? t.error.base : text,
    hover: inline ? undefined : danger ? dangerHover : hover,
    inline,
  };
}

export function Button(props: ButtonProps) {
  const [p, rest] = split(props, [
    'block',
    'children',
    'danger',
    'disabled',
    'icon',
    'iconPosition',
    'loading',
    'onClick',
    'onPress',
    'onPressDown',
    'onPressUp',
    'onMouseEnter',
    'onMouseLeave',
    'shape',
    'size',
    'variant',
    'style',
  ]);
  const target = focusTarget(rest);
  const scale = createAnimatedValue(1);
  const inactive = () => !!(p.disabled || p.loading);
  effect(() => {
    if (inactive() || reduceMotion()) scale.set(1);
  });
  const press = (down: boolean) => {
    if (reduceMotion() || inactive()) scale.set(1);
    else void scale.spring(down ? 0.98 : 1, { stiffness: 600, damping: 26, mass: 0.6 });
  };
  const m = computed(() => metrics(p.size));
  const look = computed(() => appearance(p.variant, p.danger));
  // Keep the fractional line height, but align the label origin with the
  // CSS line box. A half-pixel origin can shift the glyph baseline at 2x.
  const labelHeight = () => m().fontSize * 1.5;
  const labelInset = () => (m().height - labelHeight()) / 2;
  const iconOnly = () => p.children == null || p.children === '';
  const hovered = signal(false);
  const color = () => {
    if (!look().inline || !hovered() || p.disabled || p.loading) return look().color;
    if (p.danger) return getToken().button.dangerHover;
    return p.variant === 'link' ? getToken().primaryHover : getToken().text;
  };
  return (
    <BaseButton
      activeStyle={inactive() ? undefined : { backgroundColor: look().active }}
      // GPUI multiplies opacity into each draw. Fading the foreground too
      // blends the solid button's label with its own tinted background.
      focusVisibleStyle={focusRing()}
      disabledStyle={
        macDesktop && (p.variant === 'primary' || p.variant === 'destructive')
          ? { backgroundColor: look().background + '80', opacity: 1 }
          : { opacity: 0.5 }
      }
      hoverStyle={
        inactive() ? undefined : { backgroundColor: look().hover, borderColor: look().borderHover }
      }
      {...rest}
      busy={p.loading}
      disabled={inactive()}
      ref={target.ref}
      style={[
        {
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          cursor: inactive() ? 'not-allowed' : 'pointer',
          transform: [{ scale }],
          transitionTimingFunction: softEase,
          transitionProperty: 'background-color, border-color',
          transitionDuration: reduceMotion() ? 0 : 160,
          flexDirection: p.iconPosition === 'end' ? 'row-reverse' : 'row',
          height: m().height,
          width: p.block ? '100%' : iconOnly() ? m().height : 'fit-content',
          paddingHorizontal: iconOnly() || look().inline ? 0 : m().padding,
          backgroundColor: look().background,
          borderColor: look().border,
          borderWidth: 1,
          borderStyle: p.variant === 'dashed' ? 'dashed' : 'solid',
          borderRadius: p.shape && p.shape !== 'default' ? 999 : m().radius,
        },
        p.style,
      ]}
      onMouseEnter={(e) => {
        hovered.set(true);
        p.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        hovered.set(false);
        p.onMouseLeave?.(e);
      }}
      onPress={() => {
        if (!inactive()) (p.onPress ?? p.onClick)?.();
      }}
      onPressDown={() => {
        // GPUI on macOS otherwise leaves Return on the previously focused control.
        if (macDesktop && inputModality() === 'pointer' && !inactive() && rest.focusable !== false)
          target.focus();
        press(true);
        p.onPressDown?.();
      }}
      onPressUp={() => {
        press(false);
        p.onPressUp?.();
      }}
    >
      {p.loading ? (
        <Spin color={color()} size={m().fontSize} />
      ) : (
        <IconSlot color={color()} icon={p.icon} size={14} />
      )}
      {!iconOnly() && (
        <InlineText
          align={p.block ? 'center' : undefined}
          color={color()}
          fontSize={m().fontSize}
          lineHeight={labelHeight()}
          weight={500}
          style={{
            top:
              Math.round(labelInset()) - labelInset() + textBaseline(m().fontSize, labelHeight()),
            ...(p.block && !p.icon && !p.loading && { flex: 1, marginRight: 0 }),
          }}
        >
          {p.children}
        </InlineText>
      )}
    </BaseButton>
  );
}

export type ActionIconSize =
  | number
  | ControlSize
  | { size?: number; strokeWidth?: number; blockSize?: number; borderRadius?: number };
export interface ActionIconProps extends Omit<ButtonProps, 'variant' | 'children' | 'size'> {
  active?: boolean;
  size?: ActionIconSize;
  spin?: boolean;
  title?: string;
  variant?: 'borderless' | 'filled' | 'outlined';
}

function actionBox(size: ActionIconSize = 'middle') {
  if (typeof size === 'number')
    return { blockSize: size * 1.8, borderRadius: Math.floor((size * 1.8) / 6) };
  if (typeof size === 'object') return { blockSize: 36, borderRadius: 6, ...size };
  return {
    small: { blockSize: 24, borderRadius: 4 },
    middle: { blockSize: 36, borderRadius: 6 },
    large: { blockSize: 44, borderRadius: 8 },
  }[size];
}

export function ActionIcon(props: ActionIconProps) {
  const [p, rest] = split(props, [
    'active',
    'title',
    'variant',
    'size',
    'icon',
    'spin',
    'style',
    'onMouseEnter',
    'onMouseLeave',
    'onPressDown',
    'onPressUp',
  ]);
  const box = computed(() => actionBox(p.size));
  const tooltip = tooltipControl({
    get disabled() {
      return !p.title || rest.disabled || rest.loading;
    },
  });
  const hovered = signal(false);
  const pressed = signal(false);
  const color = () => {
    const t = getToken();
    if (rest.disabled || rest.loading) return rest.danger ? t.button.dangerBorderHover : t.muted;
    if (rest.danger)
      return pressed()
        ? t.button.dangerActive
        : hovered()
          ? t.error.base
          : t.button.dangerBorderHover;
    return pressed() ? t.text : hovered() ? t.secondary : t.muted;
  };
  return (
    <Button
      accessibilityLabel={p.title}
      tooltip={
        <BaseTooltip
          delay={400}
          disabled={!p.title || rest.disabled || rest.loading}
          endingStyle={tooltipExit()}
          offset={6}
          open={tooltip.open()}
          startingStyle={tooltipHidden()}
          style={tooltipStyle()}
          onOpenChange={tooltip.onOpenChange}
        >
          <Text color={getToken().secondary} fontSize={12} lineHeight={14.4}>
            {p.title}
          </Text>
        </BaseTooltip>
      }
      {...rest}
      icon={<IconSlot color={color()} icon={p.icon} size={p.size ?? 'middle'} spin={p.spin} />}
      selected={p.active}
      style={[
        {
          height: box().blockSize,
          width: rest.block ? '100%' : box().blockSize,
          borderRadius: rest.shape && rest.shape !== 'default' ? 999 : box().borderRadius,
        },
        p.active && { backgroundColor: getToken().fillSecondary },
        p.style,
      ]}
      variant={
        p.variant === 'filled' ? 'secondary' : p.variant === 'outlined' ? 'outline' : 'ghost'
      }
      onMouseEnter={(e) => {
        hovered.set(true);
        p.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        hovered.set(false);
        pressed.set(false);
        p.onMouseLeave?.(e);
      }}
      onPressDown={() => {
        pressed.set(true);
        p.onPressDown?.();
      }}
      onPressUp={() => {
        pressed.set(false);
        p.onPressUp?.();
      }}
    />
  );
}

export interface ActionIconGroupItem {
  danger?: boolean;
  disabled?: boolean;
  icon: JSX.Element;
  key: string;
  label: string;
  loading?: boolean;
  onClick?: () => void;
}
export interface ActionIconGroupProps extends Omit<FlexboxProps, 'children'> {
  items: ActionIconGroupItem[];
  menu?: (ActionIconGroupItem | { type: 'divider' })[];
  onActionClick?: (event: { key: string; keyPath: string[] }) => void;
  size?: ActionIconSize;
  variant?: ActionIconProps['variant'];
}
export function ActionIconGroup(props: ActionIconGroupProps) {
  let trigger: ViewRef | undefined;
  let restoreFocus = false;
  const [p, rest] = split(props, [
    'items',
    'menu',
    'onActionClick',
    'variant',
    'size',
    'disabled',
    'style',
  ]);
  const select = (item: ActionIconGroupItem) => {
    item.onClick?.();
    p.onActionClick?.({ key: item.key, keyPath: [item.key] });
  };
  return (
    <Flexbox
      horizontal
      align="center"
      width="fit-content"
      {...rest}
      style={[
        {
          padding: 2,
          borderRadius: 8,
          backgroundColor:
            !p.variant || p.variant === 'filled' ? getToken().fillTertiary : 'transparent',
          borderWidth: p.variant === 'outlined' ? 1 : 0,
          borderColor: getToken().fillSecondary,
        },
        p.style,
      ]}
    >
      <Each key={(item) => item.key} of={p.items}>
        {(item) => (
          <ActionIcon
            danger={item().danger}
            disabled={p.disabled || item().disabled}
            icon={item().icon}
            loading={item().loading}
            size={p.size ?? 'small'}
            title={item().label}
            onClick={() => select(item())}
          />
        )}
      </Each>
      {!!p.menu?.length && (
        <Menu
          align="start"
          margin={8}
          offset={6}
          popupEndingStyle={{ ...dropdownHidden, transitionTimingFunction: 'ease-in' }}
          popupStartingStyle={dropdownHidden}
          popupStyle={{
            ...transition('opacity, transform', 140),
            transformOrigin: 'left top',
            minWidth: 140,
            padding: 4,
            borderRadius: getToken().radius,
            backgroundColor: getToken().elevated,
            boxShadow: popupShadow(),
          }}
          trigger={
            <ActionIcon
              disabled={p.disabled}
              icon={Ellipsis}
              size={p.size ?? 'small'}
              title={label('more')}
              ref={(node) => {
                trigger = node;
              }}
            />
          }
          onClose={() => {
            if (restoreFocus && !p.disabled) trigger?.focus();
          }}
          onOpenChange={({ open, reason }) => {
            restoreFocus =
              !open &&
              (reason === 'select' || reason === 'cancel') &&
              inputModality() === 'keyboard';
          }}
        >
          <Each of={p.menu ?? []}>
            {(entry) => () => {
              const item = entry();
              if ('type' in item)
                return (
                  <MenuSeparator
                    style={{ height: 1, marginVertical: 4, backgroundColor: getToken().fillBorder }}
                  />
                );
              return (
                <MenuItem
                  accessibilityLabel={item.label}
                  destructive={item.danger}
                  disabled={item.disabled || item.loading || p.disabled}
                  class={
                    'focus:' + backgroundClass(getToken().fillTertiary) + ' disabled:opacity-50'
                  }
                  style={{
                    ...transition('background-color', 150),
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    borderRadius: 6,
                    paddingHorizontal: 12,
                    height: 32,
                  }}
                  onSelect={() => select(item)}
                >
                  <IconSlot
                    color={item.danger ? getToken().error.base : getToken().secondary}
                    icon={item.icon}
                    size={14}
                  />
                  <Text
                    color={item.danger ? getToken().error.base : getToken().text}
                    lineHeight={20}
                  >
                    {item.label}
                  </Text>
                </MenuItem>
              );
            }}
          </Each>
        </Menu>
      )}
    </Flexbox>
  );
}
