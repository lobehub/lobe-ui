import { computed, Image, type JSX, reduceMotion } from 'nsh';

import { type ControlSize, getToken } from './theme';

export type IconSize = ControlSize | number | { size?: number; strokeWidth?: number };
export interface IconProps {
  color?: string;
  fill?: boolean;
  /** A Lucide SVG data URI from lobe-ui/lucide or nsh-icon-lucide. */
  icon: string;
  /** Omit for decorative icons and icons inside labelled controls. */
  label?: string;
  size?: IconSize;
  spin?: boolean;
  strokeWidth?: number;
}

function pixels(size: IconSize = 16) {
  if (typeof size === 'number') return size;
  if (typeof size === 'object') return size.size ?? 24;
  return { small: 14, middle: 20, large: 24 }[size];
}

export function Icon(props: IconProps) {
  const size = computed(() => pixels(props.size));
  const src = computed(() => {
    const width =
      props.strokeWidth ?? (typeof props.size === 'object' ? props.size.strokeWidth : undefined);
    let svg = props.icon;
    if (!svg.startsWith('data:image/svg+xml,')) return svg;
    if (width !== undefined && Number.isFinite(width) && width >= 0)
      svg = svg.replace(/stroke-width=['"][\d.]+['"]/, "stroke-width='" + width + "'");
    return props.fill ? svg.replace("fill='none'", "fill='currentColor'") : svg;
  });
  return (
    <Image
      accessibilityLabel={props.label}
      accessible={!!props.label}
      class={props.spin && !reduceMotion() ? 'animate-spin' : undefined}
      fadeDuration={0}
      role={props.label ? 'image' : 'none'}
      src={src()}
      style={{
        width: size(),
        height: size(),
        flexShrink: 0,
        pointerEvents: 'none',
        tintColor: props.color ?? getToken().text,
      }}
    />
  );
}

// Existing slots can also contain arbitrary NSH elements.
export function IconSlot(props: Omit<IconProps, 'icon'> & { icon?: JSX.Element }) {
  return () => {
    const source = props.icon;
    if (typeof source !== 'string' || !source.startsWith('data:image/svg+xml,')) return source;
    return <Icon color={props.color} icon={source} size={props.size} spin={props.spin} />;
  };
}
