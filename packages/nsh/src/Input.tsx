import {
  colorScheme,
  effect,
  type InputRef,
  type JSX,
  keymap,
  reduceMotion,
  signal,
  split,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
} from 'nsh';
import {
  Input as BaseInput,
  type InputProps as NativeInputProps,
  NumberInput,
  type NumberInputProps,
  OtpInput,
  type OtpInputProps,
  Select as BaseSelect,
  type SelectProps as BaseSelectProps,
  Slider as BaseSlider,
  type SliderProps as BaseSliderProps,
  type SliderRef,
} from 'nsh/base';

import { ActionIcon, Spin } from './Button';
import { type Option, option } from './checks';
import { Icon, IconSlot } from './Icon';
import { InlineText } from './InlineText';
import { label } from './labels';
import { Flexbox, Text } from './layout';
import { Check, ChevronDown, ChevronUp, Eye, EyeOff, Search, X } from './lucide';
import {
  backgroundClass,
  controllable,
  type ControlSize,
  dropdownHidden,
  focusTarget,
  getToken,
  halfTurn,
  macDesktop,
  metrics,
  partFocus,
  popupShadow,
  textFace,
  transition,
  typography,
} from './theme';

interface FieldProps {
  size?: ControlSize;
  variant?: 'filled' | 'outlined' | 'borderless';
}

function fieldFont(size?: ControlSize) {
  return size === 'small' ? 12 : size === 'large' ? 16 : 14;
}
const variantOf = (p: FieldProps) =>
  p.variant ?? (colorScheme() === 'dark' ? 'filled' : 'outlined');
function fieldHover(p: FieldProps, disabled?: boolean): ViewStyle | undefined {
  if (disabled) return;
  const t = getToken();
  switch (variantOf(p)) {
    case 'outlined': {
      return { borderColor: t.fill };
    }
    case 'filled': {
      return { backgroundColor: t.fillSecondary };
    }
    default: {
      return;
    }
  }
}
function fieldFocus(p: FieldProps): ViewStyle | undefined {
  const t = getToken();
  switch (variantOf(p)) {
    case 'outlined': {
      return { borderColor: t.primary, boxShadow: '0 0 0 2px ' + t.primaryBg };
    }
    case 'filled': {
      return { backgroundColor: t.fillTertiary };
    }
    default: {
      return;
    }
  }
}
function field(props: FieldProps): ViewStyle {
  const t = getToken();
  const variant = variantOf(props);
  return {
    ...transition('background-color, border-color, box-shadow', 150),
    backgroundColor:
      variant === 'filled' ? t.fillTertiary : variant === 'outlined' ? t.container : 'transparent',
    borderWidth: 1,
    borderColor: variant === 'outlined' ? t.fillSecondary : 'transparent',
    borderRadius: props.size === 'small' ? t.radiusSM : t.radius,
    height: metrics(props.size).height,
    paddingHorizontal: props.size === 'small' ? 8 : 12,
  };
}

export interface InputProps extends Omit<NativeInputProps, 'onChange' | 'children'>, FieldProps {
  /** Styles for the field around the input and its adornments. */
  fieldStyle?: ViewStyle;
  label?: string;
  onChange?: (value: string) => void;
  prefix?: JSX.Element;
  suffix?: JSX.Element;
}

export function Input(props: InputProps) {
  const [p, rest] = split(props, [
    'label',
    'fieldStyle',
    'onChange',
    'prefix',
    'suffix',
    'size',
    'variant',
    'style',
  ]);
  const focused = signal(false);
  return (
    <Flexbox gap={6}>
      {p.label && (
        <Text color={getToken().secondary} fontSize={13} lineHeight={19.5} weight={500}>
          {p.label}
        </Text>
      )}
      <Flexbox
        horizontal
        align={rest.multiline ? 'stretch' : 'center'}
        focusWithinStyle={fieldFocus(p)}
        gap={8}
        hoverStyle={fieldHover(p, rest.disabled || focused())}
        style={[
          field(p),
          { cursor: rest.disabled ? 'not-allowed' : 'text' },
          rest.multiline && { height: 'auto', minHeight: 60, paddingVertical: 8 },
          p.fieldStyle,
          rest.disabled && { opacity: 0.66 },
        ]}
        onFocusIn={() => focused.set(true)}
        onFocusOut={() => focused.set(false)}
      >
        <IconSlot color={getToken().muted} icon={p.prefix} />
        <BaseInput
          accessibilityLabel={p.label}
          {...rest}
          style={[
            {
              flex: 1,
              alignSelf: 'stretch',
              color: rest.disabled ? getToken().disabled : getToken().text,
              ...typography,
              ...textFace(fieldFont(p.size)),
              top: macDesktop && rest.multiline ? -0.5 : undefined,
              lineHeight: rest.multiline
                ? fieldFont(p.size) * 1.5
                : Math.round(fieldFont(p.size) * getToken().lineHeight),
              placeholderColor: getToken().placeholder,
              fontSize: fieldFont(p.size),
            },
            p.style,
          ]}
          onChange={(e) => p.onChange?.(e.value)}
        />
        <IconSlot color={getToken().muted} icon={p.suffix} />
      </Flexbox>
    </Flexbox>
  );
}
export function TextArea(props: InputProps) {
  return <Input {...props} multiline />;
}

export function InputPassword(
  props: InputProps & {
    visibilityToggle?: boolean;
    visibilityToggleLabels?: { hide: string; show: string };
  },
) {
  const [p, rest] = split(props, ['visibilityToggle', 'visibilityToggleLabels']);
  const shown = signal(false);
  // Match the password button's tabIndex=-1. A click can give it focus
  // and Enter can toggle it again, but tabbing through the form skips it.
  const active = signal(false);
  const hovered = signal(false);
  let toggle: ViewRef | undefined;
  return (
    <Input
      {...rest}
      masked={!shown()}
      suffix={
        <>
          <IconSlot color={getToken().muted} icon={rest.suffix} />
          {p.visibilityToggle !== false && (
            <ActionIcon
              activeStyle={{ backgroundColor: 'transparent' }}
              disabled={rest.disabled}
              focusVisibleStyle={{ outlineWidth: 0 }}
              focusable={active()}
              hoverStyle={{ backgroundColor: 'transparent' }}
              size={{ blockSize: 16, size: 16 }}
              icon={
                <Icon
                  color={hovered() && !rest.disabled ? getToken().text : getToken().muted}
                  icon={shown() ? Eye : EyeOff}
                  size={16}
                />
              }
              ref={(node) => {
                toggle = node;
              }}
              title={
                shown()
                  ? (p.visibilityToggleLabels?.hide ?? label('hide'))
                  : (p.visibilityToggleLabels?.show ?? label('show'))
              }
              onFocusOut={() => active.set(false)}
              onMouseEnter={() => hovered.set(true)}
              onMouseLeave={() => hovered.set(false)}
              onClick={() => {
                shown.set(!shown());
                active.set(true);
                queueMicrotask(() => toggle?.focus());
              }}
            />
          )}
        </>
      }
    />
  );
}

export interface InputNumberProps extends Omit<NumberInputProps, 'onChange'>, FieldProps {
  onChange?: (value: number | null) => void;
}
export function InputNumber(props: InputNumberProps) {
  const [p, rest] = split(props, ['value', 'defaultValue', 'onChange', 'size', 'variant', 'style']);
  const [value, change] = controllable<number | null>(
    () => p.value,
    p.defaultValue ?? null,
    (next) => p.onChange?.(next),
  );
  const button = () =>
    ({
      width: 20,
      height: (metrics(p.size).height - 6) / 2,
      alignItems: 'center',
      justifyContent: 'center',
    }) as const;
  const focused = signal(false);
  effect(() => {
    if (!focused() || rest.disabled || rest.readonly) return;
    const bounds: Record<string, () => void> = {};
    const min = rest.min;
    const max = rest.max;
    if (min != null)
      bounds.home = () => {
        if (value() !== min) change(min);
      };
    if (max != null)
      bounds.end = () => {
        const limit = Math.max(min ?? max, max);
        if (value() !== limit) change(limit);
      };
    if (min != null || max != null)
      return keymap.bind(bounds, { when: 'always', forFocus: true, overFocused: true });
  });
  return (
    <NumberInput
      controlsRight
      controlsStyle={{ flexDirection: 'column', justifyContent: 'center', marginRight: 4 }}
      decrementButton={<Icon color={getToken().disabled} icon={ChevronDown} size={12} />}
      decrementButtonStyle={button()}
      disabledStyle={{ opacity: 0.66 }}
      focusWithinStyle={fieldFocus(p)}
      hoverStyle={fieldHover(p, rest.disabled || focused())}
      incrementButton={<Icon color={getToken().disabled} icon={ChevronUp} size={12} />}
      incrementButtonStyle={button()}
      value={value()}
      inputStyle={{
        ...typography,
        ...textFace(fieldFont(p.size)),
        flex: 1,
        textAlign: 'left',
        color: getToken().text,
        fontSize: fieldFont(p.size),
      }}
      {...rest}
      style={[field(p), { flexDirection: 'row', paddingRight: 0, alignItems: 'stretch' }, p.style]}
      onChange={(e) => change(e.value)}
      onBlur={() => {
        focused.set(false);
        rest.onBlur?.();
      }}
      onFocus={() => {
        focused.set(true);
        rest.onFocus?.();
      }}
    />
  );
}

export interface InputOTPProps extends Omit<OtpInputProps, 'length' | 'onChange'>, FieldProps {
  length?: number;
  onChange?: (value: string) => void;
}
export function InputOTP(props: InputOTPProps) {
  const [p, rest] = split(props, ['length', 'onChange', 'size', 'variant', 'style']);
  // NSH's grouped and masked controls own their secure entry, grouping and
  // custom cell slots. The regular field also allows replacing a filled cell.
  if (
    !('masked' in props) &&
    (rest.groups ?? 1) === 1 &&
    !rest.cellClass &&
    !rest.cellStyle &&
    !rest.groupStyle &&
    !rest.groupClass &&
    !rest.caretClass &&
    !rest.caretStyle &&
    typeof rest.ref !== 'object'
  ) {
    return <DigitField {...props} />;
  }
  return (
    <OtpInput
      caretStyle={{ width: 1, height: 16, backgroundColor: getToken().text }}
      disabledStyle={{ opacity: 0.5 }}
      groupStyle={{ flexDirection: 'row', gap: 8 }}
      cellClass={
        'focus:outline-2 focus:outline-offset-[3px] focus:outline-[' + getToken().primary + ']'
      }
      cellStyle={{
        ...typography,
        ...textFace(fieldFont(p.size)),
        ...field(p),
        width: metrics(p.size).height,
        fontSize: fieldFont(p.size),
        paddingHorizontal: 0,
        color: getToken().text,
        textAlign: 'center',
        justifyContent: 'center',
        alignItems: 'center',
      }}
      {...rest}
      length={p.length ?? 6}
      style={[{ gap: 8, flexDirection: 'row' }, p.style]}
      onChange={(e) => p.onChange?.(e.value)}
    />
  );
}

// A single native input keeps autofill, paste and accessibility on one field.
// Its selection covers the clicked digit, so editing it preserves the suffix.
function DigitField(props: InputOTPProps) {
  const [p, host] = split(props, [
    'ref',
    'groups',
    'value',
    'defaultValue',
    'size',
    'length',
    'variant',
    'disabled',
    'onChange',
    'onComplete',
    'validationType',
    'accessibilityLabel',
    'accessibilityDescribedBy',
    'style',
    'onFocus',
    'onBlur',
  ]);
  const length = () => Math.max(1, p.length ?? 6);
  const [value, change] = controllable(
    () => p.value ?? undefined,
    p.defaultValue ?? '',
    (next) => {
      p.onChange?.(next);
      if (next.length === length()) p.onComplete?.({ value: next });
    },
  );
  const focused = signal(false);
  const index = signal(0);
  const position = (n: number) => Math.max(0, Math.min(n, value().length, length() - 1));
  const start = () => position(index());
  const end = () => Math.min(start() + 1, value().length);
  let correcting = false;
  let input: InputRef | undefined;
  const select = (n: number) => {
    index.set(position(n));
    input?.setSelection(start(), end());
  };
  const fullwidthOffset = '０'.charCodeAt(0) - '0'.charCodeAt(0);
  const normalize = (raw: string) =>
    raw
      .replaceAll(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - fullwidthOffset))
      .replace(p.validationType === 'alphanumeric' ? /[^a-z0-9]/gi : /\D/g, '')
      .toUpperCase();
  function insert(text: string) {
    const digits = normalize(text);
    const offset = digits.length >= length() ? 0 : start();
    const next = (value().slice(0, offset) + digits + value().slice(offset + digits.length)).slice(
      0,
      length(),
    );
    if (next !== value()) change(next);
    select(offset + digits.length);
  }
  effect(() => {
    if (!focused() || p.disabled) return;
    return keymap.bind(
      {
        left: () => select(start() - 1),
        right: () => select(start() + 1),
        home: () => select(0),
        end: () => select(value().length),
        delete: () => {
          const i = start();
          if (i < value().length) change(value().slice(0, i) + value().slice(i + 1));
          select(i);
        },
      },
      { when: 'always', forFocus: true, overFocused: true },
    );
  });
  const cellWidth = 32;
  const gap = 8;
  const cellAt = (x: number) => Math.floor((x + gap / 2) / (cellWidth + gap));
  const hovered = signal(-1);
  const hover = (x: number) => hovered.set(x % (cellWidth + gap) < cellWidth ? cellAt(x) : -1);

  return (
    <Flexbox horizontal gap={gap} {...host} style={[p.disabled && { opacity: 0.5 }, p.style]}>
      {Array.from({ length: length() }, (_, i) => {
        const active = () => focused() && start() === i;
        return (
          <Flexbox
            accessibilityElementsHidden
            align="center"
            justify="center"
            style={[
              field(p),
              { width: cellWidth, paddingHorizontal: 0 },
              active() ? fieldFocus(p) : hovered() === i && fieldHover(p, p.disabled),
              active() && { outlineColor: getToken().primary, outlineWidth: 2, outlineOffset: 3 },
            ]}
          >
            <Text
              fontSize={fieldFont(p.size)}
              style={active() && { color: getToken().container, backgroundColor: getToken().text }}
            >
              {value()[i] ?? ''}
            </Text>
            {active() && !value()[i] && (
              <Flexbox
                class={reduceMotion() ? '' : 'animate-pulse'}
                style={{
                  position: 'absolute',
                  width: 1,
                  height: 16,
                  backgroundColor: getToken().text,
                }}
              />
            )}
          </Flexbox>
        );
      })}
      <BaseInput
        accessibilityDescribedBy={p.accessibilityDescribedBy ?? undefined}
        accessibilityLabel={p.accessibilityLabel ?? undefined}
        autoComplete="one-time-code"
        autoCorrect={false}
        caret={false}
        disabled={p.disabled}
        keyboardType={p.validationType === 'alphanumeric' ? 'ascii-capable' : 'number-pad'}
        pasteBehavior="report"
        selectedRange={{ start: start(), end: end() }}
        value={value()}
        ref={(node) => {
          input = node;
          if (typeof p.ref === 'function') p.ref({ node, focus: () => node.focus() });
        }}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'transparent',
          color: 'transparent',
          selectionColor: 'transparent',
          cursor: p.disabled ? 'not-allowed' : 'text',
        }}
        onMouseEnter={(e) => hover(e.position.x)}
        onMouseLeave={() => hovered.set(-1)}
        onMouseMove={(e) => hover(e.position.x)}
        onPaste={({ text }) => insert(text)}
        onBlur={() => {
          focused.set(false);
          index.set(0);
          p.onBlur?.();
        }}
        onChange={({ value: raw }) => {
          const old = value();
          const repair = correcting;
          correcting = false;
          if (raw === old) {
            if (!repair) select(start() + 1);
            return;
          }
          // Backspace deletes the selected digit, or the previous one in an empty cell.
          const removed = end() === start() ? start() - 1 : start();
          if (raw.length < old.length && raw === old.slice(0, removed) + old.slice(end())) {
            change(raw);
            select(start() - 1);
            return;
          }
          const prefix = old.slice(0, start());
          const suffix = old.slice(end());
          const replacement =
            raw.startsWith(prefix) && raw.endsWith(suffix)
              ? raw.slice(start(), raw.length - suffix.length)
              : raw;
          insert(replacement);
          // A rejected character leaves the signal unchanged. Restore the native
          // text too, otherwise the next key would edit an invisible character.
          if (old === value()) {
            correcting = true;
            input?.setSelection(0, raw.length);
            input?.insertText(old);
            select(start());
          }
        }}
        onFocus={() => {
          focused.set(true);
          p.onFocus?.();
        }}
        onSelectionChange={(range) => {
          if (focused() && (range.start !== start() || range.end !== end())) select(start());
        }}
        onTouchStart={(e) => {
          if (!p.disabled) select(cellAt(e.locationX));
        }}
      />
    </Flexbox>
  );
}

export interface SelectProps extends Omit<BaseSelectProps, 'items' | 'onChange'>, FieldProps {
  /** Size the trigger to the selected label and chevron. */
  autoWidth?: boolean;
  onChange?: (value: string | null) => void;
  options: Option[];
  valueStyle?: TextStyle;
}
export function Select(props: SelectProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'onChange',
    'options',
    'autoWidth',
    'valueStyle',
    'popupStyle',
    'size',
    'variant',
    'style',
  ]);
  const [value, change] = controllable<string | null>(
    () => p.value,
    p.defaultValue ?? null,
    (v) => p.onChange?.(v),
  );
  const focus = partFocus(rest);
  const opened = signal(rest.defaultOpen ?? false);
  const open = () => rest.open ?? opened();
  // BaseSelect toggles on release. Open on pointer down like the React
  // trigger, then consume only the matching release (keyboard still toggles).
  let openingPress = false;
  const fill = () =>
    variantOf(p) === 'filled' ? getToken().fillSecondary : getToken().fillTertiary;
  const outline = (active: boolean) =>
    'inset 0 0 0 1px ' + (active ? getToken().fill : getToken().fillSecondary);
  const items = () =>
    p.options.map(option).map((item) => ({
      value: item.value,
      title: item.label ?? item.value,
      disabled: item.disabled,
    }));
  return (
    <BaseSelect
      align="start"
      clearButton={<Icon color={getToken().muted} icon={X} size="small" />}
      clearButtonAccessibilityLabel={label('clear')}
      cover={false}
      disabledStyle={{ opacity: 0.6 }}
      itemClass={'focus:' + backgroundClass(getToken().fillTertiary) + ' disabled:opacity-50'}
      margin={8}
      offset={6}
      popupEndingStyle={dropdownHidden}
      popupStartingStyle={dropdownHidden}
      hoverStyle={
        rest.disabled || open()
          ? undefined
          : variantOf(p) === 'outlined'
            ? { boxShadow: outline(true) }
            : { backgroundColor: fill() }
      }
      itemStyle={{
        ...transition('background-color', 150),
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: getToken().radiusSM,
        color: getToken().text,
        fontSize: 13,
      }}
      popupStyle={[
        {
          ...transition('opacity, transform', 150),
          transformOrigin: 'center top',
          boxShadow: popupShadow(),
          backgroundColor: getToken().elevated,
          borderRadius: 8,
          padding: 4,
        },
        p.popupStyle,
      ]}
      renderItem={(entry) => (
        <Flexbox horizontal align="center" gap={8} justify="space-between">
          <Text fontSize={fieldFont(p.size)} style={{ flexShrink: 1 }}>
            {entry.title}
          </Text>
          {entry.value === value() && <Icon icon={Check} size={14} />}
        </Flexbox>
      )}
      trigger={
        <Flexbox
          horizontal
          align="center"
          flex={p.autoWidth ? undefined : 1}
          gap={8}
          height={metrics(p.size).height}
          justify="space-between"
          style={p.autoWidth ? { flexGrow: 1 } : undefined}
          paddingInline={
            (p.size === 'small' ? 8 : 12) + (!p.autoWidth && variantOf(p) === 'outlined' ? 1 : 0)
          }
          onTouchCancelCapture={() => {
            openingPress = false;
          }}
          onTouchEndCapture={() => {
            if (openingPress)
              requestAnimationFrame(() => {
                openingPress = false;
              });
          }}
          onTouchStartCapture={(event) => {
            openingPress = false;
            if (event.pointerType === 'mouse' && !rest.disabled && !open()) {
              openingPress = true;
              opened.set(true);
              rest.onOpenChange?.({ open: true, reason: 'triggerPress' });
            }
          }}
        >
          <InlineText
            fontSize={fieldFont(p.size)}
            style={p.valueStyle}
            color={
              rest.disabled
                ? getToken().disabled
                : value() == null
                  ? getToken().muted
                  : getToken().text
            }
          >
            {items().find((i) => i.value === value())?.title ?? rest.placeholder}
          </InlineText>
          <Flexbox
            style={{
              ...transition('transform', 150),
              transform: [{ rotate: open() ? halfTurn : '0deg' }],
            }}
          >
            <Icon color={getToken().secondary} icon={ChevronDown} size="small" />
          </Flexbox>
        </Flexbox>
      }
      {...rest}
      {...focus.events}
      items={items()}
      open={open()}
      value={value()}
      style={[
        field(p),
        // BaseSelect uses the inner trigger width to position its popup.
        { borderWidth: 0, cursor: rest.disabled ? 'not-allowed' : 'pointer' },
        variantOf(p) === 'outlined' && { boxShadow: outline(open()) },
        !open() && focus.ring(),
        open() && { backgroundColor: fill() },
        { alignItems: 'center', flexDirection: 'row', paddingHorizontal: 0 },
        p.autoWidth && { width: 'fit-content' },
        p.style,
      ]}
      onChange={(e) => change(e.value)}
      onOpenChange={(event) => {
        if (openingPress && event.reason === 'triggerPress') {
          openingPress = false;
          return;
        }
        opened.set(event.open);
        rest.onOpenChange?.(event);
      }}
    />
  );
}

export interface SliderProps extends Pick<
  BaseSliderProps,
  'disabled' | 'min' | 'max' | 'step' | 'testID' | 'accessibilityLabel' | 'style'
> {
  defaultValue?: number;
  label?: string;
  onChange?: (value: number) => void;
  onChangeComplete?: (value: number) => void;
  unit?: string;
  value?: number;
}
export function Slider(props: SliderProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'label',
    'unit',
    'onChange',
    'onChangeComplete',
  ]);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? props.min ?? 0,
    (v) => p.onChange?.(v),
  );
  let thumb: SliderRef | undefined;
  return (
    <Flexbox
      gap={8}
      // Keep the track pixel aligned while giving back the half point NSH
      // adds to the 19.5 pt label. This matters when sliders are stacked.
      style={macDesktop && (p.label || p.unit) ? { marginBottom: -0.5 } : undefined}
    >
      {(p.label || p.unit) && (
        <Flexbox horizontal align="center" gap={8} justify="space-between">
          <Text color={getToken().secondary} fontSize={13} lineHeight={19.5} weight={500}>
            {p.label}
          </Text>
          <Text
            fontSize={13}
            lineHeight={19.5}
            style={{ fontVariant: 'tabular-nums' }}
            weight={600}
          >
            {value()}
            {p.unit ? ' ' + p.unit : ''}
          </Text>
        </Flexbox>
      )}
      <BaseSlider
        accessibilityLabel={p.label}
        disabledStyle={{ cursor: 'not-allowed' }}
        ref={(node) => {
          thumb = node;
        }}
        onMouseUp={() => {
          if (!rest.disabled) thumb?.focus();
        }}
        {...rest}
        indicatorStyle={{ height: 4, borderRadius: 2, backgroundColor: getToken().fillSecondary }}
        rangeStyle={{ backgroundColor: getToken().primary, borderRadius: 2 }}
        trackStyle={{ height: 20, justifyContent: 'center' }}
        value={value()}
        thumbClass={
          rest.disabled
            ? undefined
            : 'ring-1 ring-[' +
              getToken().container +
              '] hover:ring-2 active:ring-2 hover:ring-[' +
              getToken().primaryBorder +
              '] active:ring-[' +
              getToken().primaryBorder +
              ']'
        }
        thumbStyle={{
          ...transition('box-shadow', 150),
          width: 8,
          height: 16,
          borderRadius: 4,
          backgroundColor: rest.disabled ? getToken().disabled : getToken().primary,
          boxShadow: rest.disabled ? '0 0 0 1px ' + getToken().container : undefined,
        }}
        onChange={(e) => typeof e.value === 'number' && change(e.value)}
        onChangeEnd={(e) => typeof e.value === 'number' && p.onChangeComplete?.(e.value)}
      />
    </Flexbox>
  );
}

export interface SearchBarProps extends InputProps {
  allowClear?: boolean;
  clearLabel?: string;
  loading?: boolean;
  onClear?: () => void;
  onInputChange?: (value: string) => void;
  onSearch?: (value: string) => void;
}
export function SearchBar(props: SearchBarProps) {
  const [p, rest] = split(props, [
    'allowClear',
    'clearLabel',
    'onClear',
    'value',
    'defaultValue',
    'loading',
    'onInputChange',
    'onSearch',
    'onChange',
    'onSubmit',
    'prefix',
    'suffix',
  ]);
  const field = focusTarget(rest);
  const [value, change] = controllable(
    () => p.value,
    p.defaultValue ?? '',
    (next) => {
      p.onChange?.(next);
      p.onInputChange?.(next);
    },
  );
  return (
    <Input
      returnKeyType="search"
      {...rest}
      ref={field.ref}
      value={value()}
      prefix={
        !p.loading && p.prefix != null ? (
          p.prefix
        ) : (
          <Flexbox style={{ marginRight: 4 }}>
            {p.loading ? (
              <Spin color={getToken().placeholder} size={14} />
            ) : (
              <Icon color={getToken().placeholder} icon={Search} size={14} />
            )}
          </Flexbox>
        )
      }
      suffix={
        <>
          {p.allowClear !== false && !!value() && !rest.disabled && (
            <ActionIcon
              hoverStyle={{ backgroundColor: getToken().secondary }}
              icon={<Icon color={getToken().container} icon={X} size={10} />}
              size={{ size: 10, blockSize: 16, borderRadius: 8 }}
              style={{ backgroundColor: getToken().muted }}
              title={p.clearLabel ?? label('clearSearch')}
              onClick={() => {
                change('');
                field.focus();
                p.onClear?.();
              }}
            />
          )}
          <IconSlot color={getToken().muted} icon={p.suffix} />
        </>
      }
      onChange={change}
      onSubmit={(e) => {
        p.onSubmit?.(e);
        p.onSearch?.(e.text);
      }}
    />
  );
}
