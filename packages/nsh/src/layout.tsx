import {
  Scroll,
  type ScrollProps,
  signal,
  split,
  Text as NativeText,
  type TextProps as NativeTextProps,
  type TextStyle,
  View,
  type ViewProps,
  type ViewStyle,
} from 'nsh';

import { getToken, textBaseline, textFace, typography } from './theme';

const directions = {
  'horizontal': 'row',
  'horizontal-reverse': 'row-reverse',
  'vertical': 'column',
  'vertical-reverse': 'column-reverse',
} as const;

export interface FlexboxProps extends ViewProps {
  align?: ViewStyle['alignItems'];
  allowShrink?: boolean;
  direction?: keyof typeof directions;
  distribution?: ViewStyle['justifyContent'];
  flex?: ViewStyle['flex'];
  gap?: number;
  height?: ViewStyle['height'];
  horizontal?: boolean;
  justify?: ViewStyle['justifyContent'];
  padding?: number;
  paddingBlock?: number;
  paddingInline?: number;
  visible?: boolean;
  width?: ViewStyle['width'];
  wrap?: ViewStyle['flexWrap'];
}

export function Flexbox(props: FlexboxProps) {
  const [p, rest] = split(props, [
    'align',
    'allowShrink',
    'distribution',
    'visible',
    'direction',
    'flex',
    'gap',
    'height',
    'horizontal',
    'justify',
    'padding',
    'paddingBlock',
    'paddingInline',
    'width',
    'wrap',
    'style',
    'children',
  ]);
  const axis = () => (p.horizontal ? 'row' : directions[p.direction ?? 'vertical']);
  const justify = () => p.justify ?? p.distribution;
  return (
    <View
      {...rest}
      style={[
        {
          alignItems: p.align,
          flex: p.flex,
          flexDirection: axis(),
          minWidth: p.allowShrink ? 0 : undefined,
          display: p.visible === false ? 'none' : undefined,
          flexWrap: p.wrap,
          alignContent: p.wrap && p.wrap !== 'nowrap' ? 'stretch' : undefined,
          gap: p.gap,
          height: p.height,
          justifyContent: justify(),
          padding: p.padding,
          paddingHorizontal: p.paddingInline,
          paddingVertical: p.paddingBlock,
          width:
            p.width ?? (axis() === 'row' && justify()?.startsWith('space-') ? '100%' : undefined),
        },
        p.style,
      ]}
    >
      {p.children}
    </View>
  );
}

export function Center(props: FlexboxProps) {
  return <Flexbox {...props} align="center" justify="center" />;
}

export interface GridProps extends FlexboxProps {
  maxItemWidth?: number;
  rows?: number;
}

export function Grid(props: GridProps) {
  const [p, rest] = split(props, ['rows', 'style', 'gap', 'maxItemWidth', 'onLayout']);
  const width = signal<number>();
  const gap = () => p.gap ?? 14;
  // Equivalent to the web grid's auto-fill minimum, capped by the requested column count.
  const columns = () => {
    const limit = Math.max(1, Math.floor(p.rows ?? 3));
    const available = width();
    if (available === undefined) return limit;
    const fit = Math.floor((available + gap()) / (Math.max(1, p.maxItemWidth ?? 240) + gap()));
    return Math.min(limit, Math.max(1, fit));
  };
  return (
    <Flexbox
      {...rest}
      gap={gap()}
      style={[
        { display: 'grid', gridTemplateColumns: `repeat(${columns()}, minmax(0, 1fr))` },
        p.style,
      ]}
      onLayout={(event) => {
        width.set(event.bounds.size.width);
        p.onLayout?.(event);
      }}
    />
  );
}

export interface BlockProps extends FlexboxProps {
  clickable?: boolean;
  glass?: boolean;
  shadow?: boolean;
  variant?: 'filled' | 'outlined' | 'borderless';
}

export function Block(props: BlockProps) {
  const [p, rest] = split(props, ['clickable', 'glass', 'shadow', 'variant', 'style']);
  const hover = () => {
    if (!p.clickable) return undefined;
    const t = getToken();
    if (p.variant === 'outlined') return { borderColor: t.fill };
    return { backgroundColor: p.variant === 'borderless' ? t.fillTertiary : t.fillSecondary };
  };
  return (
    <Flexbox
      hoverStyle={hover()}
      {...rest}
      style={[
        { borderRadius: getToken().radius },
        p.clickable && { cursor: 'pointer' },
        p.glass && { backdropFilter: 'saturate(150%) blur(10px)' },
        p.shadow && {
          boxShadow: `0 1px 2px ${getToken().border}, 0 3px 6px -4px ${getToken().borderSecondary}`,
        },
        p.variant === 'outlined'
          ? {
              borderWidth: 1,
              borderColor: getToken().fillSecondary,
              backgroundColor: getToken().outlined,
            }
          : p.variant !== 'borderless' && { backgroundColor: getToken().fillTertiary },
        p.style,
      ]}
    />
  );
}

export function ScrollArea(props: ScrollProps) {
  return (
    <Scroll focusable {...props} style={[{ flex: 1 }, props.style]}>
      {props.children}
    </Scroll>
  );
}

export interface TextProps extends NativeTextProps {
  align?: TextStyle['textAlign'];
  color?: string;
  fontSize?: number;
  italic?: boolean;
  lineHeight?: number;
  strong?: boolean;
  type?: 'secondary' | 'success' | 'warning' | 'danger' | 'info';
  underline?: boolean;
  weight?: TextStyle['fontWeight'];
}

export function Text(props: TextProps) {
  const [p, rest] = split(props, [
    'align',
    'color',
    'fontSize',
    'italic',
    'lineHeight',
    'strong',
    'type',
    'underline',
    'weight',
    'style',
    'children',
  ]);
  const color = () => {
    const t = getToken();
    if (!p.type) return t.text;
    return p.type === 'secondary' ? t.muted : t[p.type === 'danger' ? 'error' : p.type].base;
  };
  return (
    <NativeText
      {...rest}
      style={[
        {
          ...typography,
          color: p.color ?? color(),
          fontSize: p.fontSize ?? 14,
          fontStyle: p.italic ? 'italic' : 'normal',
          ...textFace(p.fontSize ?? 14, p.weight ?? (p.strong ? 700 : 400)),
          lineHeight: p.lineHeight ?? (p.fontSize ?? 14) * getToken().lineHeight,
          top: textBaseline(p.fontSize ?? 14, p.lineHeight) || undefined,
          textAlign: p.align,
          textDecorationLine: p.underline ? 'underline' : 'none',
        },
        p.style,
      ]}
    >
      {p.children}
    </NativeText>
  );
}

export function Divider(
  props: ViewProps & { dashed?: boolean; orientation?: 'vertical' | 'horizontal' },
) {
  const [p, rest] = split(props, ['dashed', 'orientation', 'children', 'style']);
  const vertical = () => p.orientation === 'vertical';
  const rule = () => (
    <View
      style={{
        flex: 1,
        width: vertical() ? 1 : undefined,
        height: vertical() ? undefined : 1,
        backgroundColor: p.dashed ? undefined : getToken().borderSecondary,
        // A one-sided dashed border on a zero-height view disappears on GPUI.
        backgroundImage: p.dashed
          ? 'repeating-linear-gradient(to ' +
            (vertical() ? 'bottom' : 'right') +
            ', ' +
            getToken().borderSecondary +
            ' 0px 3px, transparent 3px 5px)'
          : undefined,
      }}
    />
  );
  return (
    <Flexbox
      {...rest}
      align="center"
      gap={vertical() ? 0 : 12}
      horizontal={!vertical()}
      style={[
        vertical() ? { alignSelf: 'center', height: 14, width: 1 } : { width: '100%' },
        p.style,
      ]}
    >
      {rule()}
      {!vertical() && p.children != null && (
        <>
          <Text fontSize={12} lineHeight={18} type="secondary">
            {p.children}
          </Text>
          {rule()}
        </>
      )}
    </Flexbox>
  );
}
