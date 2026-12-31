import {
  colorScheme,
  type ComponentHostProps,
  effect,
  inputModality,
  keymap,
  platform,
  reduceMotion,
  signal,
  type TextStyle,
  type ViewRef,
  type ViewStyle,
  windowSize,
} from 'nsh';
import type { TooltipProps } from 'nsh/base';
import { currentWindow } from 'nsh/desktop';

import { fontFamily, tokens } from './tokens';

export type ControlSize = 'small' | 'middle' | 'large';
export type Status = 'info' | 'success' | 'warning' | 'error';
export const easeOut = 'cubic-bezier(0.215, 0.61, 0.355, 1)';
export const typography = { fontFamily, fontSmoothing: 'antialiased' } as const;
export const macDesktop = platform.os === 'macos' && platform.idiom === 'desktop';
// GPUI 0.12 leaves SVGs facing down at exactly 180° (and at scaleY -1).
// Keep the rotation transition and finish within a fraction of a pixel.
export const halfTurn = macDesktop ? '179.99deg' : '180deg';

// GPUI mounts dialogs across the entire content area. Its surface size
// can exclude the title bar a second time. Follow this window on resize.
export function dialogViewport() {
  const win = macDesktop ? currentWindow() : undefined;
  return () => win?.state()?.contentBounds.size ?? windowSize();
}

// GPUI on macOS draws heavier stems for the same face, even with grayscale
// smoothing requested. Use the next lighter face and compensate for its
// narrower advances. Fixed-pitch faces keep their original cell width.
export function textFace(size: number, weight: TextStyle['fontWeight'] = 400) {
  if (!macDesktop) return { fontWeight: weight };
  const value = weight === 'bold' ? 700 : weight === 'normal' ? 400 : Number(weight);
  if (size > 24 || value < 400 || value > 700 || value % 100 !== 0) return { fontWeight: weight };
  return { fontWeight: value - 100, letterSpacing: size * (value === 400 ? 0.007 : 0.013) };
}

export const codeFace = macDesktop ? { fontWeight: 300, letterSpacing: 0 } : {};

// Core Text and Chromium round the ascender of these Geist line boxes
// differently at 2×. Offset the glyphs without changing the layout advance.
export function textBaseline(size: number, lineHeight?: number) {
  if (!macDesktop) return 0;
  const compact = size === 14 && (lineHeight === 17.5 || lineHeight === 21);
  return size === 13 || size === 24 || compact || (size === 12 && lineHeight === 18) ? -0.5 : 0;
}

export const getToken = () => tokens[colorScheme()];
// NSH exposes some item states only through classes. Keep their backgrounds
// tied to the theme, including translucent fills on elevated surfaces.
export const backgroundClass = (color: string) => 'bg-[' + color.replaceAll(' ', '') + ']';
export const focusRing = () => ({
  outlineColor: getToken().info.base + 'e6',
  outlineOffset: 2,
  outlineWidth: 2,
});

// Retain a focus target without replacing a caller's object or callback ref.
export function focusTarget<T extends ViewRef>(props: { ref?: T | ((node: T) => void) }) {
  let target: T | undefined;
  const attach = (node: T) => {
    target = node;
    if (typeof props.ref === 'function') props.ref(node);
  };
  return {
    get ref() {
      return typeof props.ref === 'object' ? props.ref : attach;
    },
    focus() {
      (typeof props.ref === 'object' ? props.ref : target)?.focus();
    },
  };
}

// Composite controls keep keyboard focus on their host. Paint the ring on
// the interactive part, leaving the label and description outside it.
export function partFocus(props: Pick<ComponentHostProps, 'onFocusIn' | 'onFocusOut'>) {
  const focused = signal(false);
  const visible = () => focused() && inputModality() === 'keyboard';
  return {
    visible,
    ring: () => (visible() ? focusRing() : undefined),
    events: {
      onFocusIn: () => {
        focused.set(true);
        props.onFocusIn?.();
      },
      onFocusOut: () => {
        focused.set(false);
        props.onFocusOut?.();
      },
    },
  };
}

export const metrics = (size: ControlSize = 'middle') =>
  ({
    large: { fontSize: 14, height: 40, padding: 16, radius: getToken().radius },
    middle: { fontSize: 13, height: 32, padding: 14, radius: getToken().radiusSM },
    small: { fontSize: 12, height: 24, padding: 8, radius: getToken().radiusSM },
  })[size];

// Read the controlled prop at the point of use. NSH components run only once.
export function controllable<T>(
  value: () => T | undefined,
  initial: T,
  change: (next: T, previous: T) => void,
) {
  const local = signal(initial);
  const read = () => {
    const current = value();
    return current === undefined ? local() : current;
  };
  const write = (next: T) => {
    const previous = read();
    if (value() === undefined) local.set(next);
    change(next, previous);
  };
  return [read, write] as const;
}

export const transition = (property: string, duration: number): ViewStyle => ({
  transitionDuration: reduceMotion() ? 0 : duration,
  transitionProperty: property,
  transitionTimingFunction: easeOut,
});
export const softEase = 'cubic-bezier(0.32, 0.72, 0, 1)';
export const exitEase = 'cubic-bezier(0.4, 0, 1, 1)';
// NSH's tooltips handle hover and focus but deliberately leave Escape to
// the application. Keep the binding scoped to the visible tooltip.
export function tooltipControl(props: TooltipProps) {
  const local = signal(props.defaultOpen ?? false);
  const open = () => !props.disabled && (props.open ?? local());
  const onOpenChange: NonNullable<TooltipProps['onOpenChange']> = (event) => {
    if (props.open == null) local.set(event.open);
    props.onOpenChange?.(event);
  };
  effect(() => {
    if (open()) return keymap.bind('escape', () => onOpenChange({ open: false, reason: 'cancel' }));
  });
  return { open, onOpenChange };
}
export const tooltipHidden = (placement = 'top'): ViewStyle => ({
  opacity: 0,
  transform: [
    { translateX: placement === 'left' ? 3 : placement === 'right' ? -3 : 0 },
    { translateY: placement === 'top' ? 3 : placement === 'bottom' ? -3 : 0 },
    { scale: 0.97 },
  ],
});
export const tooltipExit = (placement?: string): ViewStyle => ({
  ...tooltipHidden(placement),
  ...transition('opacity, transform', 100),
  transitionTimingFunction: exitEase,
  transitionDelay: reduceMotion() ? 0 : 100,
});
export const popupHidden = (placement = 'bottom'): ViewStyle => ({
  opacity: 0,
  transform: [
    { translateX: placement === 'left' ? 6 : placement === 'right' ? -6 : 0 },
    { translateY: placement === 'top' ? 6 : placement === 'bottom' ? -6 : 0 },
    { scale: 0.96 },
  ],
});
export const popupShadow = () => getToken().shadowSecondary + ', ' + getToken().ring;
export const dropdownHidden: ViewStyle = { opacity: 0, transform: [{ scaleY: 0.92 }] };
export const tooltipStyle = (): ViewStyle => ({
  ...transition('opacity, transform', 160),
  transitionTimingFunction: 'cubic-bezier(0.33, 1, 0.68, 1)',
  backgroundColor: getToken().elevated,
  paddingHorizontal: 8,
  paddingVertical: 4,
  borderRadius: getToken().radiusSM,
  boxShadow: getToken().shadowTertiary + ', ' + getToken().ring,
});
