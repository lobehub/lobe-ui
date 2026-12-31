import {
  type ComponentHostProps,
  reduceMotion,
  signal,
  split,
  View,
  type ViewRef,
  type ViewStyle,
} from 'nsh';
import {
  Checkbox as BaseCheckbox,
  Radio as BaseRadio,
  RadioGroup as BaseRadioGroup,
  Switch as BaseSwitch,
} from 'nsh/base';

import { Spin } from './Button';
import { Icon } from './Icon';
import { label } from './labels';
import { Flexbox, Text } from './layout';
import { Check, Minus, Star } from './lucide';
import { controllable, focusRing, getToken, partFocus, transition } from './theme';

interface CheckProps extends ComponentHostProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}
export interface SwitchProps extends CheckProps {
  defaultValue?: boolean;
  description?: string;
  label?: string;
  loading?: boolean;
  size?: 'default' | 'small';
  stretchOnPress?: boolean;
  value?: boolean;
}

export function Switch(props: SwitchProps) {
  const [p, rest] = split(props, [
    'checked',
    'defaultChecked',
    'value',
    'defaultValue',
    'description',
    'disabled',
    'label',
    'loading',
    'onChange',
    'size',
    'style',
    'stretchOnPress',
  ]);
  const [checked, change] = controllable(
    () => p.value ?? p.checked,
    p.defaultValue ?? p.defaultChecked ?? false,
    (v) => p.onChange?.(v),
  );
  const small = () => p.size === 'small';
  const over = signal(false);
  const inactive = () => !!p.disabled || !!p.loading;
  const hover = () => over() && !inactive();
  const focus = partFocus(rest);
  const field = () => !!(p.label || p.description);
  const control = (
    <BaseSwitch
      accessibilityHint={p.description}
      accessibilityLabel={p.label}
      {...rest}
      {...focus.events}
      checked={checked()}
      disabled={inactive()}
      thumb={p.loading && <Spin color={getToken().primary} size={small() ? 8 : 12} />}
      style={[
        { flexShrink: 0, alignSelf: 'center', cursor: inactive() ? 'not-allowed' : 'pointer' },
        !field() && p.style,
      ]}
      thumbClass={[
        small() ? 'checked:translate-x-[12px]' : 'checked:translate-x-[14px]',
        p.stretchOnPress !== false && !inactive() && !reduceMotion()
          ? small()
            ? 'active:scale-x-[1.333333] active:translate-x-[2px] checked:active:translate-x-[10px]'
            : 'active:scale-x-[1.222222] active:translate-x-[2px] checked:active:translate-x-[12px]'
          : '',
      ].join(' ')}
      thumbStyle={{
        transitionProperty: reduceMotion() ? 'none' : 'transform',
        transitionTimingFunction: 'spring(360, 24)',
        width: small() ? 12 : 18,
        height: small() ? 12 : 18,
        borderRadius: 99,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: getToken().container,
        boxShadow: inactive()
          ? undefined
          : hover()
            ? '0 0 0 0.5px #0000000a, 0 1px 1px #00000014, 0 6px 14px #001e503d'
            : '0 0 0 0.5px #0000000a, 0 1px 1px #0000000f, 0 3px 8px #001e5029',
      }}
      trackStyle={{
        ...focus.ring(),
        overflow: 'hidden',
        cursor: inactive() ? 'not-allowed' : 'pointer',
        backgroundColor: checked()
          ? hover()
            ? getToken().primaryHover
            : getToken().primary
          : hover()
            ? getToken().fill
            : getToken().fillSecondary,
        opacity: inactive() ? 0.45 : 1,
        boxShadow: checked() ? 'inset 0 1.5px 3px #0000002e' : 'inset 0 1.5px 2px #00000014',
        ...transition('background-color, box-shadow', 200),
        borderRadius: 99,
        padding: 2,
        width: small() ? 28 : 36,
        height: small() ? 16 : 22,
      }}
      onChange={(e) => change(e.checked)}
      onMouseEnter={(e) => {
        over.set(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        over.set(false);
        rest.onMouseLeave?.(e);
      }}
    />
  );
  // The label activates the switch, but only the track responds visually to
  // a pointer. The description and the empty space between them are inert.
  return () =>
    field() ? (
      <Flexbox
        allowShrink
        horizontal
        align="center"
        gap={16}
        justify="space-between"
        style={[{ flexShrink: 1 }, p.style]}
        width="100%"
      >
        <Flexbox gap={2} style={{ minWidth: 0, flexShrink: 1 }}>
          {p.label && (
            <View
              accessibilityElementsHidden
              focusable={false}
              style={{ alignSelf: 'flex-start' }}
              onPress={inactive() ? undefined : () => change(!checked())}
            >
              <Text weight={500}>{p.label}</Text>
            </View>
          )}
          {p.description && (
            <Text fontSize={12} lineHeight={18} type="secondary">
              {p.description}
            </Text>
          )}
        </Flexbox>
        {control}
      </Flexbox>
    ) : (
      control
    );
}

export interface CheckboxProps extends CheckProps {
  backgroundColor?: string;
  children?: string;
  indeterminate?: boolean;
  shape?: 'square' | 'circle';
  size?: number;
}
const checkLayout = (size = 16) =>
  ({
    flexDirection: 'row',
    flexShrink: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: Math.floor(size / 2),
  }) as const;

function indicator(
  size = 16,
  active: boolean,
  disabled?: boolean,
  color?: string,
  hovered?: boolean,
): ViewStyle {
  const t = getToken();
  const fill = color ?? t.primary;
  return {
    width: size,
    height: size,
    flexShrink: 0,
    borderWidth: 1,
    borderColor: disabled ? t.fill : active ? fill : hovered ? t.border : t.borderSecondary,
    backgroundColor: disabled ? t.fill : active ? fill : t.container,
    opacity: disabled ? 0.25 : 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...transition('background-color, border-color', 150),
  };
}
export function Checkbox(props: CheckboxProps) {
  const [p, rest] = split(props, [
    'backgroundColor',
    'checked',
    'children',
    'defaultChecked',
    'indeterminate',
    'onChange',
    'shape',
    'size',
    'style',
  ]);
  const [checked, change] = controllable(
    () => p.checked,
    p.defaultChecked ?? false,
    (v) => p.onChange?.(v),
  );
  const active = () => p.indeterminate || checked();
  const hovered = signal(false);
  const focus = partFocus(rest);
  return (
    <BaseCheckbox
      accessibilityLabel={p.children}
      {...rest}
      {...focus.events}
      checked={checked()}
      indeterminate={p.indeterminate}
      style={[checkLayout(p.size), { cursor: rest.disabled ? 'not-allowed' : 'pointer' }, p.style]}
      indicator={
        active() && (
          <Icon
            color={rest.disabled ? getToken().text : getToken().background}
            icon={p.indeterminate ? Minus : Check}
            size={(p.size ?? 16) * (p.shape === 'circle' ? 0.66 : 0.75)}
            strokeWidth={3}
          />
        )
      }
      indicatorStyle={{
        ...focus.ring(),
        ...indicator(p.size, active(), rest.disabled, p.backgroundColor, hovered()),
        borderRadius: p.shape === 'circle' ? 99 : Math.max(4, Math.round((p.size ?? 16) / 4)),
      }}
      onChange={(e) => change(e.checked)}
      onMouseEnter={(e) => {
        hovered.set(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        hovered.set(false);
        rest.onMouseLeave?.(e);
      }}
    >
      {p.children && (
        <Text style={{ flexShrink: 1, minWidth: 0 }} type={rest.disabled ? 'secondary' : undefined}>
          {p.children}
        </Text>
      )}
    </BaseCheckbox>
  );
}

export interface RadioProps extends CheckProps {
  backgroundColor?: string;
  children?: string;
  description?: string;
  size?: number;
}
export function Radio(props: RadioProps) {
  const [p, rest] = split(props, [
    'backgroundColor',
    'checked',
    'description',
    'children',
    'defaultChecked',
    'onChange',
    'size',
    'style',
  ]);
  const [checked, change] = controllable(
    () => p.checked,
    p.defaultChecked ?? false,
    (v) => p.onChange?.(v),
  );
  const hovered = signal(false);
  const dot = () => Math.round((p.size ?? 16) * 0.375);
  const focus = partFocus(rest);
  return (
    <BaseRadio
      accessibilityLabel={p.children}
      {...rest}
      {...focus.events}
      checked={checked()}
      style={[checkLayout(p.size), { cursor: rest.disabled ? 'not-allowed' : 'pointer' }, p.style]}
      onChange={(e) => change(e.checked)}
      onMouseEnter={(e) => {
        hovered.set(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        hovered.set(false);
        rest.onMouseLeave?.(e);
      }}
    >
      <View
        style={{
          ...focus.ring(),
          ...indicator(p.size, checked(), rest.disabled, p.backgroundColor, hovered()),
          borderRadius: 99,
        }}
      >
        {checked() && (
          <View
            style={{
              width: dot(),
              height: dot(),
              borderRadius: 99,
              backgroundColor: rest.disabled ? getToken().text : getToken().background,
            }}
          />
        )}
      </View>
      {(p.children || p.description) && (
        <Flexbox>
          {p.children && (
            <Text
              style={{ flexShrink: 1, minWidth: 0 }}
              type={rest.disabled ? 'secondary' : undefined}
            >
              {p.children}
            </Text>
          )}
          {p.description && (
            <Text fontSize={12} lineHeight={18} type="secondary">
              {p.description}
            </Text>
          )}
        </Flexbox>
      )}
    </BaseRadio>
  );
}

export type Option =
  string | { value: string; label?: string; disabled?: boolean; description?: string };
export const option = (value: Option): Exclude<Option, string> =>
  typeof value === 'string' ? { value } : value;
interface GroupProps<T> extends ComponentHostProps {
  defaultValue?: T;
  disabled?: boolean;
  gap?: number;
  horizontal?: boolean;
  onChange?: (value: T) => void;
  options: Option[];
  size?: number;
  value?: T;
}
export interface RadioGroupProps extends GroupProps<string> {
  label?: string;
  optionVariant?: 'cards' | 'list' | 'pills';
}
export function RadioGroup(props: RadioGroupProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'disabled',
    'gap',
    'horizontal',
    'label',
    'size',
    'optionVariant',
    'onChange',
    'options',
    'style',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? '',
    (v) => p.onChange?.(v),
  );
  const refs = new Map<string, ViewRef>();
  const compact = () => p.optionVariant === 'cards' || p.optionVariant === 'pills';
  const itemStyle = (selected: boolean): ViewStyle | undefined => {
    if (!compact()) return;
    return {
      borderWidth: 1,
      borderColor: selected ? getToken().primary : getToken().borderSecondary,
      ...(p.optionVariant === 'cards'
        ? { padding: 12, borderRadius: getToken().radiusLG, alignItems: 'flex-start' }
        : { paddingVertical: 4, paddingHorizontal: 12, borderRadius: 99 }),
    };
  };
  return (
    <Flexbox gap={4}>
      {p.label && (
        <Text color={getToken().secondary} fontSize={13} lineHeight={20}>
          {p.label}
        </Text>
      )}
      <BaseRadioGroup
        accessibilityLabel={p.label}
        {...rest}
        axis={p.horizontal === false ? 'vertical' : 'horizontal'}
        style={[
          {
            flexDirection: p.horizontal === false ? 'column' : 'row',
            gap: p.gap ?? (compact() ? 8 : 12),
            flexWrap: 'wrap',
          },
          p.style,
        ]}
      >
        <Each key={(item) => item.value} of={p.options.map(option)}>
          {(item) => (
            <Radio
              checked={item().value === value()}
              description={item().description}
              disabled={p.disabled || item().disabled}
              ref={(node) => refs.set(item().value, node)}
              size={p.size}
              style={itemStyle(item().value === value())}
              onChange={() => {
                refs.get(item().value)?.focus();
                change(item().value);
              }}
            >
              {item().label ?? item().value}
            </Radio>
          )}
        </Each>
      </BaseRadioGroup>
    </Flexbox>
  );
}

export interface CheckboxGroupProps extends GroupProps<string[]> {
  shape?: CheckboxProps['shape'];
}
export function CheckboxGroup(props: CheckboxGroupProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'disabled',
    'onChange',
    'options',
    'size',
    'shape',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? [],
    (v) => p.onChange?.(v),
  );
  return (
    <Flexbox horizontal gap={12} role="group" wrap="wrap" {...rest}>
      <Each key={(item) => item.value} of={p.options.map(option)}>
        {(item) => (
          <Checkbox
            checked={value().includes(item().value)}
            disabled={p.disabled || item().disabled}
            shape={p.shape}
            size={p.size}
            onChange={(checked) =>
              change(
                checked ? [...value(), item().value] : value().filter((v) => v !== item().value),
              )
            }
          >
            {item().label ?? item().value}
          </Checkbox>
        )}
      </Each>
    </Flexbox>
  );
}

export interface RateProps extends ComponentHostProps {
  allowHalf?: boolean;
  color?: string;
  count?: number;
  defaultValue?: number;
  disabled?: boolean;
  gap?: number;
  label?: string;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  reviewCount?: number;
  showValue?: boolean;
  size?: number;
  value?: number;
}
export function Rate(props: RateProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'count',
    'allowHalf',
    'reviewCount',
    'disabled',
    'readOnly',
    'color',
    'size',
    'gap',
    'label',
    'showValue',
    'onChange',
    'style',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? 0,
    (v) => p.onChange?.(v),
  );
  const count = () => Math.max(0, Math.floor(p.count ?? 5));
  let target: ViewRef | undefined;
  const hover = signal<number | undefined>(undefined);
  const shown = () => Math.min(count(), Math.max(0, value()));
  const size = () => p.size ?? 20;
  const gap = () => p.gap ?? size() / 2;
  const interactive = () => !p.disabled && !p.readOnly;
  const at = (x: number) => {
    const span = size() + gap();
    const index = Math.floor(x / span);
    const offset = x - index * span;
    if (index < 0 || index >= count() || offset > size()) return;
    return index + (p.allowHalf && offset < size() / 2 ? 0.5 : 1);
  };
  const adjust = (key: string) => {
    if (!interactive()) return;
    const step = p.allowHalf ? 0.5 : 1;
    let next = shown();
    if (key === 'Home') next = 0;
    else if (key === 'End') next = count();
    else if (key === 'ArrowLeft' || key === 'ArrowDown') next -= step;
    else if (key === 'ArrowRight' || key === 'ArrowUp') next += step;
    else return;
    change(Math.max(0, Math.min(count(), Math.round(next / step) * step)));
  };
  const fraction = (index: number) =>
    Math.max(0, Math.min(1, (interactive() ? (hover() ?? shown()) : shown()) - index));
  return (
    <Flexbox gap={6}>
      {p.label && (
        <Text color={getToken().secondary} fontSize={12} lineHeight={18} weight={500}>
          {p.label}
        </Text>
      )}
      <Flexbox horizontal align="center" gap={8}>
        <View
          accessibilityLabel={p.label}
          {...rest}
          accessible
          captureKeys={interactive() ? ['left', 'right', 'up', 'down', 'home', 'end'] : 'none'}
          disabled={p.disabled}
          focusVisibleStyle={{ ...focusRing(), outlineColor: getToken().text }}
          focusable={interactive()}
          role={p.readOnly ? 'image' : 'adjustable'}
          accessibilityValue={{
            min: 0,
            max: count(),
            now: shown(),
            text: shown().toFixed(1) + ' / ' + count(),
          }}
          ref={
            typeof rest.ref === 'object'
              ? rest.ref
              : (view) => {
                  target = view;
                  if (typeof rest.ref === 'function') rest.ref(view);
                }
          }
          style={[
            {
              flexDirection: 'row',
              gap: gap(),
              opacity: p.disabled ? 0.5 : 1,
              borderRadius: 4,
              cursor: interactive() ? 'pointer' : 'default',
            },
            p.style,
          ]}
          onKeyDown={(e) => adjust(e.key)}
          onAccessibilityAction={(e) => {
            if (e.actionName === 'increment') adjust('ArrowRight');
            else if (e.actionName === 'decrement') adjust('ArrowLeft');
            else rest.onAccessibilityAction?.(e);
          }}
          onMouseLeave={(e) => {
            hover.set(undefined);
            rest.onMouseLeave?.(e);
          }}
          onMouseMove={(e) => {
            if (interactive()) hover.set(at(e.position.x));
            rest.onMouseMove?.(e);
          }}
          onPress={(e) => {
            const rating = at(e.position.x);
            if (interactive() && rating !== undefined && e.clickCount !== 0) {
              (typeof rest.ref === 'object' ? rest.ref : target)?.focus();
              change(rating);
            }
          }}
        >
          <Each key={(i) => i} of={Array.from({ length: count() }, (_, i) => i)}>
            {(i) => (
              <View
                style={{
                  width: size(),
                  height: size(),
                  pointerEvents: 'none',
                  transform: [
                    {
                      scale:
                        interactive() && !reduceMotion() && Math.ceil(hover() ?? 0) === i() + 1
                          ? 1.1
                          : 1,
                    },
                  ],
                  transitionProperty: 'transform',
                  transitionDuration: reduceMotion() ? 0 : 150,
                }}
              >
                <View style={{ opacity: 0.12 }}>
                  <Icon fill icon={Star} size={size()} />
                </View>
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    overflow: 'hidden',
                    width: size() * fraction(i()),
                    height: size(),
                  }}
                >
                  <Icon fill color={p.color ?? getToken().warning.base} icon={Star} size={size()} />
                </View>
              </View>
            )}
          </Each>
        </View>
        {p.showValue && (
          <Text fontSize={13} lineHeight={20} weight={600}>
            {shown().toFixed(1)}
          </Text>
        )}
        {p.reviewCount != null && (
          <Text fontSize={12} lineHeight={18} type="secondary">
            {p.reviewCount.toLocaleString()} {label('reviews')}
          </Text>
        )}
      </Flexbox>
    </Flexbox>
  );
}
