import { colorScheme, keymap, signal, split, type ViewRef } from 'nsh';
import { ShortcutInput, type ShortcutInputProps } from 'nsh/base';

import { ActionIcon } from './Button';
import { Icon } from './Icon';
import { label } from './labels';
import { Flexbox, Text } from './layout';
import {
  ArrowBigUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightToLine,
  ArrowUp,
  ChevronUp,
  Command,
  CornerDownLeft,
  Delete,
  Grid2x2,
  Option,
  Space,
  Undo2,
  X,
} from './lucide';
import { controllable, type ControlSize, getToken, metrics, transition } from './theme';

export interface HotkeyInputProps extends Omit<ShortcutInputProps, 'onChange'> {
  allowClear?: boolean;
  allowReset?: boolean;
  hotkeyConflicts?: string[];
  isApple?: boolean;
  onChange?: (value: string) => void;
  onClear?: (value: string) => void;
  onConflict?: (key: string) => void;
  onReset?: (value: string, resetValue: string) => void;
  resetValue?: string;
  shadow?: boolean;
  size?: ControlSize;
  texts?: { clear?: string; conflicts?: string; invalidCombination?: string; reset?: string };
  variant?: 'filled' | 'outlined' | 'borderless';
}

const symbols: Record<string, string> = {
  comma: ',',
  period: '.',
  slash: '?',
  semicolon: ';',
  quote: "'",
  backquote: '`',
  backslash: '\\',
  bracketleft: '[',
  bracketright: ']',
  minus: '-',
  equal: '+',
  plus: '+',
};
const arrows: Record<string, string> = {
  up: ArrowUp,
  down: ArrowDown,
  left: ArrowLeft,
  right: ArrowRight,
  space: Space,
};
const macIcons: Record<string, string> = {
  ctrl: ChevronUp,
  alt: Option,
  mod: Command,
  meta: Command,
  shift: ArrowBigUp,
  tab: ArrowRightToLine,
  enter: CornerDownLeft,
  backspace: Delete,
};
const modifiers = ['ctrl', 'meta', 'mod', 'alt', 'shift'];
const order = (key: string) =>
  modifiers.includes(key) ? modifiers.indexOf(key) : modifiers.length;
function keys(shortcut: string, apple: boolean) {
  const parts = shortcut
    .toLowerCase()
    .replaceAll('++', '+equal')
    .split('+')
    .filter(Boolean)
    .map((key) => {
      if (key === 'cmd' || key === 'command') key = 'meta';
      if (key === 'control') key = 'ctrl';
      if (key === 'commandorcontrol' || key === (apple ? 'meta' : 'ctrl')) return 'mod';
      return key;
    });
  return [...new Set(parts)];
}

function Keycap(props: { name: string; apple: boolean }) {
  const icon = () =>
    arrows[props.name] ??
    (props.apple ? macIcons[props.name] : props.name === 'meta' ? Grid2x2 : undefined);
  const text = () =>
    symbols[props.name] ??
    (props.name === 'mod' ? 'Ctrl' : props.name.charAt(0).toUpperCase() + props.name.slice(1));
  return (
    <Flexbox
      align="center"
      height={22}
      justify="center"
      paddingInline={8}
      style={{
        minWidth: 22,
        borderRadius: getToken().radiusSM,
        backgroundColor: getToken().fillTertiary,
      }}
    >
      {icon() ? (
        <Icon
          color={getToken().secondary}
          icon={icon()}
          size={props.name === 'shift' ? 14 : 12}
          strokeWidth={props.name === 'shift' ? 1.75 : 2}
        />
      ) : (
        <Text color={getToken().secondary} fontSize={12} lineHeight={13.2}>
          {text()}
        </Text>
      )}
    </Flexbox>
  );
}

export function HotkeyInput(props: HotkeyInputProps) {
  const [p, rest] = split(props, [
    'value',
    'defaultValue',
    'shadow',
    'size',
    'variant',
    'allowClear',
    'allowReset',
    'resetValue',
    'isApple',
    'hotkeyConflicts',
    'onConflict',
    'onChange',
    'onClear',
    'onReset',
    'texts',
    'style',
    'placeholder',
  ]);
  const [value, change] = controllable(
    () => p.value ?? undefined,
    p.defaultValue ?? '',
    (v) => p.onChange?.(v),
  );
  const nativeApple = keymap.label('mod+k').includes('⌘');
  const apple = () => p.isApple ?? nativeApple;
  const reset = () => p.resetValue ?? '';
  const normalized = (shortcut: string) => keys(shortcut, apple()).sort().join('+');
  const error = signal<'conflict' | 'invalid' | null>(null);
  const recording = signal(false);
  const variant = () => p.variant ?? (colorScheme() === 'dark' ? 'filled' : 'outlined');
  const displayed = () => keys(value(), apple()).sort((a, b) => order(a) - order(b));
  const shadow = () => {
    const { border, borderSecondary } = getToken();
    return [
      '0 1px 0 -1px ' + border,
      '0 1px 2px -0.5px ' + border,
      '0 2px 2px -1px ' + borderSecondary,
      '0 3px 6px -4px ' + borderSecondary,
    ].join(', ');
  };
  let recorder: ViewRef | undefined;
  const set = (next: string) => {
    error.set(null);
    change(next);
  };
  const clear = () => {
    const previous = value();
    set('');
    p.onClear?.(previous);
  };
  const record = (raw: string) => {
    (typeof rest.ref === 'object' ? rest.ref : recorder)?.blur();
    const shortcut = keys(raw, apple()).join('+');
    if (!shortcut) {
      if (p.allowClear) clear();
    } else if (!shortcut.includes('+')) error.set('invalid');
    else if (
      p.hotkeyConflicts?.some(
        (item) => item !== reset() && normalized(item) === normalized(shortcut),
      )
    ) {
      error.set('conflict');
      p.onConflict?.(shortcut);
    } else set(shortcut);
  };

  return (
    <Flexbox gap={8}>
      <Flexbox
        horizontal
        align="center"
        justify="space-between"
        hoverStyle={
          rest.disabled || error()
            ? undefined
            : variant() === 'outlined'
              ? { borderColor: getToken().fill }
              : {
                  backgroundColor:
                    variant() === 'filled' ? getToken().fillSecondary : getToken().fillTertiary,
                }
        }
        style={[
          {
            ...transition('background-color, border-color', 150),
            height: p.size ? metrics(p.size).height : 36,
            borderRadius: getToken().radius,
            paddingHorizontal: 12,
            opacity: rest.disabled ? 0.5 : 1,
            boxShadow: p.shadow ? shadow() : undefined,
            borderWidth: error() || variant() === 'outlined' ? 1 : 0,
            borderColor: error() ? getToken().error.base : getToken().fillSecondary,
            backgroundColor: recording()
              ? getToken().fillSecondary
              : variant() === 'filled'
                ? getToken().fillTertiary
                : variant() === 'outlined'
                  ? getToken().container
                  : 'transparent',
          },
          p.style,
        ]}
      >
        {/* Keep NSH's native key capture and accessibility. The visible caps are decorative. */}
        <ShortcutInput
          {...rest}
          placeholder={p.placeholder ?? label('shortcut')}
          value={value()}
          ref={
            typeof rest.ref === 'object'
              ? rest.ref
              : (node) => {
                  recorder = node;
                  if (typeof rest.ref === 'function') rest.ref(node);
                }
          }
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
          }}
          onChange={(e) => record(e.value)}
          onBlur={() => {
            recording.set(false);
            rest.onBlur?.();
          }}
          onFocus={() => {
            error.set(null);
            recording.set(true);
            rest.onFocus?.();
          }}
        />
        <Flexbox
          accessibilityElementsHidden
          horizontal
          align="center"
          gap={2}
          style={{ pointerEvents: 'none', minWidth: 0, flexShrink: 1, overflow: 'hidden' }}
        >
          {recording() || !value() ? (
            <Text style={{ numberOfLines: 1 }} type="secondary">
              {p.placeholder ?? label('shortcut')}
            </Text>
          ) : (
            <Each of={displayed()}>{(key) => <Keycap apple={apple()} name={key()} />}</Each>
          )}
        </Flexbox>
        {!recording() &&
          !!value() &&
          !rest.disabled &&
          (p.allowReset !== false || p.allowClear) && (
            <Flexbox horizontal gap={4}>
              {p.allowReset !== false && value() !== reset() && (
                <ActionIcon
                  icon={Undo2}
                  size="small"
                  title={p.texts?.reset ?? label('resetBinding')}
                  variant="filled"
                  onClick={() => {
                    const previous = value();
                    set(reset());
                    p.onReset?.(previous, reset());
                  }}
                />
              )}
              {p.allowClear && (
                <ActionIcon
                  icon={X}
                  size="small"
                  title={p.texts?.clear ?? label('clearBinding')}
                  variant="filled"
                  onClick={clear}
                />
              )}
            </Flexbox>
          )}
      </Flexbox>
      {error() && (
        <Text fontSize={12} role="alert" type="danger">
          {error() === 'invalid'
            ? (p.texts?.invalidCombination ?? label('invalid'))
            : (p.texts?.conflicts ?? label('conflict'))}
        </Text>
      )}
    </Flexbox>
  );
}
