import {
  Canvas,
  type ComponentHostProps,
  computed,
  createAnimatedValue,
  effect,
  Image,
  type JSX,
  pixelRatio,
  reduceMotion,
  signal,
  split,
  View,
  type ViewProps,
  type ViewRef,
  type ViewStyle,
} from 'nsh';
import {
  Avatar as BaseAvatar,
  type AvatarProps as BaseAvatarProps,
  Progress as BaseProgress,
  TextView,
  type TextViewBlock,
  type TextViewInline,
  type TextViewProps,
} from 'nsh/base';

import { marble } from './avatar';
import { Icon, IconSlot } from './Icon';
import { IconControl } from './IconControl';
import { InlineText } from './InlineText';
import { label } from './labels';
import { Center, Flexbox, Text } from './layout';
import { Check, X } from './lucide';
import { codeInlines } from './syntax';
import {
  codeFace,
  type ControlSize,
  getToken,
  macDesktop,
  type Status,
  textFace,
  typography,
} from './theme';
import { fontFamilyCode } from './tokens';

export interface AvatarProps extends BaseAvatarProps {
  alt?: string;
  avatar?: string;
  background?: string;
  bordered?: boolean;
  borderedColor?: string;
  fallbackColors?: string[];
  fallbackVariant?: 'marble' | 'text' | 'initials';
  shape?: 'circle' | 'square';
  size?: number;
  sliceText?: boolean;
  title?: string;
}
export function Avatar(props: AvatarProps) {
  const [p, rest] = split(props, [
    'alt',
    'avatar',
    'background',
    'bordered',
    'borderedColor',
    'fallbackColors',
    'fallbackVariant',
    'sliceText',
    'shape',
    'size',
    'title',
    'style',
  ]);
  const size = () => p.size ?? 48;
  const image = () => p.avatar && /^(https?:|asset:|data:|file:)/.test(p.avatar);
  const name = () => p.title || p.alt || p.avatar || '';
  const emoji = () => !!p.avatar && !image() && /\p{Extended_Pictographic}/u.test(p.avatar);
  const fallback = computed(() => {
    if (p.fallbackVariant === 'text' || p.fallbackVariant === 'initials' || !name() || emoji())
      return;
    return marble(name(), p.fallbackColors);
  });
  const text = () => {
    if (emoji()) return p.avatar;
    const value = ((!image() && p.avatar) || p.title || p.alt || '').trim().toUpperCase();
    if (p.fallbackVariant === 'initials') {
      const words = value.split(/\s+/);
      return (words[0][0] ?? '') + (words.length > 1 ? words.at(-1)![0] : '');
    }
    return p.sliceText === false ? value : value.slice(0, 2);
  };
  return (
    <BaseAvatar
      accessibilityLabel={p.alt ?? p.title}
      imageStyle={{ width: '100%', height: '100%' }}
      name={p.title ?? p.alt}
      src={image() ? p.avatar : undefined}
      fallback={
        fallback() ? (
          <Image fadeDuration={0} src={fallback()} style={{ width: size(), height: size() }} />
        ) : (
          <Text fontSize={size() * (emoji() ? 0.75 : 0.5)} lineHeight={size()} weight={700}>
            {text()}
          </Text>
        )
      }
      fallbackStyle={{
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
      }}
      {...rest}
      style={[
        {
          width: size(),
          height: size(),
          borderRadius: p.shape === 'circle' ? 999 : size() < 24 ? size() / 3 : size() / 6,
          boxShadow: p.bordered
            ? `0 0 0 2px ${getToken().background}, 0 0 0 4px ${p.borderedColor ?? getToken().muted}`
            : undefined,
          overflow: 'hidden',
          backgroundColor:
            p.background ?? (fallback() || emoji() ? 'transparent' : getToken().border),
        },
        p.style,
      ]}
    />
  );
}

export interface TagProps extends ViewProps {
  closable?: boolean;
  closeLabel?: string;
  color?: Status;
  icon?: JSX.Element;
  onClick?: () => void;
  onClose?: () => void;
  shape?: 'normal' | 'round';
  size?: ControlSize;
  variant?: 'filled' | 'outlined' | 'borderless' | 'solid';
}
export function Tag(props: TagProps) {
  const [p, rest] = split(props, [
    'color',
    'closable',
    'closeLabel',
    'onClick',
    'icon',
    'onClose',
    'shape',
    'size',
    'variant',
    'children',
    'style',
  ]);
  const closed = signal(false);
  const tone = () => (p.color ? getToken()[p.color] : undefined);
  const fg = () =>
    p.variant === 'solid'
      ? p.color
        ? getToken().solid
        : getToken().onPrimary
      : (tone()?.base ?? getToken().secondary);
  return () =>
    closed() ? null : (
      <Flexbox
        {...rest}
        horizontal
        align="center"
        gap={4.8}
        justify="center"
        style={[
          {
            height: p.size === 'large' ? 28 : p.size === 'small' ? 20 : 22,
            width: 'fit-content',
            paddingHorizontal:
              p.shape === 'round'
                ? p.size === 'small'
                  ? 8
                  : p.size === 'large'
                    ? 14
                    : 10
                : p.size === 'small'
                  ? 4
                  : p.size === 'large'
                    ? 12
                    : 8,
            borderRadius: p.shape === 'round' ? 99 : p.size === 'large' ? 6 : 3,
            borderWidth: p.variant === 'outlined' ? 1 : 0,
            borderColor: tone()?.fillTertiary ?? getToken().fillSecondary,
            backgroundColor:
              p.variant === 'solid'
                ? (tone()?.base ?? getToken().primary)
                : p.variant === 'borderless'
                  ? 'transparent'
                  : (tone()?.fillTertiary ??
                    (p.variant === 'outlined' ? getToken().container : getToken().fillTertiary)),
          },
          p.style,
        ]}
        onPress={p.onClick ?? rest.onPress}
      >
        <IconSlot color={fg()} icon={p.icon} size={12} />
        <InlineText color={fg()} fontSize={12} lineHeight={14.4}>
          {p.children}
        </InlineText>
        {p.closable && (
          <IconControl
            blockSize={10}
            icon={X}
            kind="tag"
            label={p.closeLabel ?? label('remove')}
            size={10}
            onClick={() => {
              closed.set(true);
              p.onClose?.();
            }}
          />
        )}
      </Flexbox>
    );
}

export interface BadgeProps extends ViewProps {
  color?: string;
  count?: number | string;
  dot?: boolean;
  overflowCount?: number;
  showZero?: boolean;
  size?: 'small' | 'default';
  status?: 'default' | 'processing' | 'success' | 'warning' | 'error';
  text?: string;
}
export function Badge(props: BadgeProps) {
  const [p, rest] = split(props, [
    'count',
    'color',
    'dot',
    'overflowCount',
    'showZero',
    'size',
    'status',
    'text',
    'children',
  ]);
  const status = () => p.status !== undefined || p.text !== undefined;
  const dot = () => status() || p.dot;
  const size = () => (status() ? 6 : p.dot ? 8 : p.size === 'small' ? 14 : 18);
  const markWidth = signal(0);
  const color = () => {
    const t = getToken();
    if (p.color) return p.color;
    if (!status()) return t.error.base;
    if (!p.status || p.status === 'default') return t.disabled;
    return p.status === 'processing' ? t.info.base : t[p.status].base;
  };
  const mark = (attached: boolean) => (
    <Flexbox
      align="center"
      height={size()}
      justify="center"
      style={[
        {
          backgroundColor: color(),
          borderRadius: 99,
          minWidth: size(),
          paddingHorizontal: dot() ? 0 : 5,
          boxShadow: dot() ? undefined : `0 0 0 1.5px ${getToken().container}`,
        },
        attached && { position: 'absolute', top: -size() / 2, right: -(markWidth() || size()) / 2 },
      ]}
      onLayout={(e) => markWidth.set(e.bounds.size.width)}
    >
      {!dot() && (
        <Text
          color={getToken().solid}
          fontSize={11}
          lineHeight={size()}
          style={{ ...codeFace, fontFamily: 'monospace' }}
          weight={500}
        >
          {typeof p.count === 'number' && p.count > (p.overflowCount ?? 99)
            ? (p.overflowCount ?? 99) + '+'
            : p.count}
        </Text>
      )}
    </Flexbox>
  );
  const content = (children: JSX.Element) => (
    <Flexbox horizontal align="center" gap={8} {...rest}>
      {children}
      {(dot() || (p.count != null && (p.count !== 0 || p.showZero))) && mark(children != null)}
      {p.text && <InlineText>{p.text}</InlineText>}
    </Flexbox>
  );
  return () => content(p.children);
}

export interface ProgressProps extends ComponentHostProps {
  caption?: string;
  format?: (percent: number) => string;
  label?: string;
  percent: number;
  showInfo?: boolean;
  showStatusIcon?: boolean;
  size?: ControlSize | number;
  status?: 'normal' | 'active' | 'success' | 'exception';
  strokeColor?: string;
  strokeWidth?: number;
  type?: 'line' | 'circle';
}
export function Progress(props: ProgressProps) {
  const [p, rest] = split(props, [
    'percent',
    'type',
    'caption',
    'format',
    'label',
    'showInfo',
    'showStatusIcon',
    'size',
    'status',
    'strokeColor',
    'strokeWidth',
  ]);
  const diameter = () =>
    typeof p.size === 'number' ? p.size : p.size === 'small' ? 20 : p.size === 'large' ? 72 : 40;
  const percent = () => Math.max(0, Math.min(100, p.percent));
  const angle = createAnimatedValue((percent() / 50 - 0.5) * Math.PI);
  let bar: ViewRef | undefined;
  effect(() => {
    const target = (percent() / 50 - 0.5) * Math.PI;
    if (p.type === 'circle') {
      if (reduceMotion()) angle.set(target);
      else void angle.timing(target, { duration: 300, easing: 'ease' });
    } else if (!reduceMotion()) {
      (typeof rest.ref === 'object' ? rest.ref : bar)?.animateLayout({
        duration: 300,
        type: 'bezier',
        bezier: [0.25, 0.1, 0.25, 1],
      });
    }
  });
  const height = () =>
    typeof p.size === 'number' ? p.size : p.size === 'large' ? 6 : p.size === 'small' ? 2 : 4;
  const fill = () =>
    p.strokeColor ??
    (p.status === 'active'
      ? getToken().info.base
      : p.status === 'exception'
        ? getToken().error.base
        : p.status === 'success'
          ? getToken().success.base
          : getToken().primary);
  const info = (fontSize: number) =>
    p.showStatusIcon !== false && (p.status === 'success' || p.status === 'exception') ? (
      <Icon color={fill()} icon={p.status === 'success' ? Check : X} size={14} />
    ) : (
      <Text fontSize={fontSize}>{p.format?.(percent()) ?? percent() + '%'}</Text>
    );
  return (
    <Flexbox gap={6}>
      {p.type === 'circle' ? (
        <Center
          accessibilityLabel={p.label}
          accessibilityValue={{ min: 0, max: 100, now: percent() }}
          height={diameter()}
          role="progressbar"
          width={diameter()}
          {...rest}
        >
          <Canvas
            style={{ position: 'absolute', width: '100%', height: '100%' }}
            draw={(ctx, { width, height }) => {
              const size = Math.min(width, height);
              const stroke =
                p.strokeWidth ??
                (typeof p.size === 'number'
                  ? Math.max(2, Math.round((size * 3) / 40))
                  : p.size === 'small'
                    ? 2
                    : p.size === 'large'
                      ? 4
                      : 3);
              ctx.lineCap = 'round';
              ctx.lineWidth = stroke;
              const arc = (end: number | typeof angle, color: string) => {
                ctx.strokeStyle = color;
                ctx.beginPath();
                ctx.arc(
                  width / 2,
                  height / 2,
                  Math.max(0, size / 2 - (p.strokeWidth === undefined ? stroke : stroke / 2)),
                  -Math.PI / 2,
                  end,
                );
                ctx.stroke();
              };
              arc(1.5 * Math.PI, getToken().fillTertiary);
              arc(angle, fill());
            }}
          />
          {p.showInfo !== false && diameter() >= 40 && info(Math.round(diameter() * 0.15 + 6))}
        </Center>
      ) : (
        <>
          {(p.label || p.showInfo !== false) && (
            <Flexbox horizontal align="center" justify="space-between">
              <Text color={getToken().secondary} fontSize={12}>
                {p.label}
              </Text>
              {p.showInfo !== false && info(12)}
            </Flexbox>
          )}
          <BaseProgress
            accessibilityLabel={p.label}
            {...rest}
            indicatorClass={p.status === 'active' && !reduceMotion() ? 'animate-pulse' : ''}
            indicatorStyle={{ height: height(), borderRadius: 99, backgroundColor: fill() }}
            value={percent()}
            ref={
              typeof rest.ref === 'object'
                ? rest.ref
                : (node) => {
                    bar = node;
                    if (typeof rest.ref === 'function') rest.ref(node);
                  }
            }
            trackStyle={{
              height: height(),
              borderRadius: 99,
              backgroundColor: getToken().fillTertiary,
            }}
          />
        </>
      )}
      {p.type === 'circle' && p.label && <Text>{p.label}</Text>}
      {p.caption && (
        <Text fontSize={12} type="secondary">
          {p.caption}
        </Text>
      )}
    </Flexbox>
  );
}

export function Skeleton(
  props: ViewProps & { width?: ViewStyle['width']; height?: number; active?: boolean },
) {
  const [p, rest] = split(props, ['width', 'height', 'active', 'style']);
  return (
    <View
      class={p.active === false || reduceMotion() ? '' : 'animate-pulse'}
      {...rest}
      style={[
        {
          backgroundColor: getToken().fillSecondary,
          width: p.width ?? '100%',
          height: p.height ?? 14,
          borderRadius: 999,
        },
        p.style,
      ]}
    />
  );
}

export interface MarkdownProps extends Omit<TextViewProps, 'markdown' | 'children'> {
  children: string;
  fontSize?: number;
  lineHeight?: number;
  variant?: 'default' | 'chat';
}

// GPUI paints the entire padded code run. A transparent outer span reserves
// the margin without inserting spaces or attachments into selectable text.
function separateCodeMargins(inlines: TextViewInline[]) {
  for (const [index, inline] of inlines.entries()) {
    if (inline.type === 'code') inlines[index] = { type: 'highlight', content: [inline] };
    else if ('content' in inline && inline.content) separateCodeMargins(inline.content);
  }
}

export function Markdown(props: MarkdownProps) {
  const [p, rest] = split(props, ['children', 'fontSize', 'lineHeight', 'styles', 'variant']);
  const chat = () => p.variant === 'chat';
  const size = () => p.fontSize ?? (chat() ? 14 : 16);
  const line = () => p.lineHeight ?? size() * (chat() ? 1.6 : 1.8);
  const tracking = () => textFace(size()).letterSpacing ?? 0;
  // Preserve caller-supplied documents, highlights and extension renderers.
  const codeMargin = computed(
    () =>
      macDesktop &&
      !rest.html &&
      !rest.document &&
      !rest.extensions &&
      !p.styles?.highlight &&
      !rest.classes?.highlight &&
      !p.styles?.code &&
      !rest.classes?.code &&
      p.children.includes('`') &&
      !/==|<mark\b/i.test(p.children),
  );
  // Tight lists render as plain list items in React. Mark their inline
  // runs so they do not inherit the tracking of a prose paragraph.
  const document = computed(() => {
    if (
      rest.document ||
      rest.html ||
      (chat() && !codeMargin() && !/^[ \t]*(?:>|```|~~~|(?:[+*-]|\d+[.)])\s)/m.test(p.children))
    )
      return;
    const doc = TextView.parse(p.children, rest.options, rest.extensions);
    function visit(blocks: TextViewBlock[], tight = false) {
      for (const block of blocks) {
        if (codeMargin()) {
          if (block.type === 'paragraph' || block.type === 'heading')
            separateCodeMargins(block.content);
          if (block.type === 'details') separateCodeMargins(block.summary);
          if (block.type === 'table') {
            for (const cell of block.head) separateCodeMargins(cell.content);
            for (const row of block.rows ?? [])
              for (const cell of row) separateCodeMargins(cell.content);
          }
        }
        if (block.type === 'codeBlock' && !rest.renderCodeBlock && !block.content?.length)
          block.content = codeInlines(block.code, block.language, getToken().syntax);
        if (block.type === 'paragraph' && tight && !p.styles?.textStyle)
          block.content = [{ type: 'textStyle', content: block.content }];
        if (block.type === 'list')
          for (const item of block.items) visit(item.children, !block.loose);
        if (block.type === 'blockquote' || block.type === 'details') visit(block.children);
      }
    }
    visit(doc.blocks);
    for (const footnote of doc.footnotes ?? []) visit(footnote.children);
    return doc;
  });
  // Plain paragraphs have 4px outer margins and a collapsed 1em gap in
  // React. TextView already reserves 0.72em between adjacent blocks. Split
  // the remainder across both edges, without changing headings or lists.
  const prose = computed(() => {
    const blocks = document()?.blocks;
    return !chat() && !!blocks?.length && blocks.every((block) => block.type === 'paragraph');
  });
  const paragraphEdge = () => (prose() ? size() * 0.14 : 0);
  const outerGap = () => (prose() ? Math.max(0, 4 - paragraphEdge()) : 0);
  // GPUI rounds shaped text runs independently. Compensate for the
  // different advances in compact chat and ordinary prose paragraphs.
  const paragraphTracking = () =>
    macDesktop && prose() ? 0.025 : macDesktop && chat() ? 0.022 : 0.02;
  const heading = (multiple: number) => {
    const scale = 1 + (multiple - 1) * (chat() ? 0.25 : 1);
    const margin = Math.max(size(), size() * scale * (chat() ? 0.1 : 0.8));
    return {
      fontWeight: 700 as const,
      letterSpacing: 0,
      fontSize: size() * scale,
      lineHeight: size() * scale * 1.25,
      marginTop: margin,
      // Account for the inter-block space already reserved by TextView.
      marginBottom: margin - size() * 0.72,
    };
  };
  return (
    <TextView
      selectable
      web={{ element: 'article' }}
      {...rest}
      document={document() ?? rest.document}
      markdown={document() ? undefined : p.children}
      styles={{
        root: {
          ...typography,
          ...textFace(size()),
          paddingHorizontal: 1,
          paddingTop: chat() ? 4 : outerGap(),
          paddingBottom: chat() ? (macDesktop ? 3.5 : 4) : outerGap(),
          fontSize: size(),
          lineHeight: line(),
          color: getToken().text,
        },
        list: {
          marginLeft: size() * 0.7,
          // Offset the extra half-step introduced when TextView snaps the
          // previous paragraph and the first list baseline independently.
          marginTop: size() * 0.3125 - (1 - 1 / pixelRatio()) / 2 - (macDesktop ? 1 : 0),
          marginBottom: size() * 0.5625,
        },
        heading1: heading(2.5),
        heading2: heading(2),
        heading3: heading(1.5),
        heading4: heading(1.25),
        heading5: heading(1),
        heading6: heading(1),
        blockquote: {
          borderLeftWidth: 4,
          borderColor: getToken().border,
          paddingHorizontal: size(),
          color: getToken().secondary,
        },
        paragraph: {
          letterSpacing: size() * paragraphTracking() + tracking(),
          ...(prose() && { marginVertical: paragraphEdge() }),
          lineHeight: line(),
          ...(macDesktop && !chat() && { top: -1 }),
        },
        textStyle: { letterSpacing: tracking() },
        ...(macDesktop && {
          strong: {
            ...textFace(size(), 600),
            letterSpacing:
              (textFace(size(), 600).letterSpacing ?? 0) + (chat() || prose() ? size() * 0.02 : 0),
          },
        }),
        ...(codeMargin() && {
          highlight: { backgroundColor: 'transparent', paddingHorizontal: size() * 0.875 * 0.25 },
        }),
        listItem: { marginBottom: size() * (chat() ? 0.1 : 0.42) },
        listMarker: {
          color: getToken().muted,
          // TextView shares a marker style between ordered and unordered lists.
          // Keep the native marker for numbers, chat and mixed lists.
          ...(!chat() &&
            !rest.document &&
            !rest.html &&
            !/^[ \t]*\d+[.)]\s/m.test(p.children) &&
            (macDesktop
              ? {
                  // Compressing the bullet glyph clips its bottom half on GPUI.
                  backgroundColor: getToken().muted,
                  color: 'transparent',
                  height: size() * 0.08,
                  marginRight: size() * 0.625,
                  paddingRight: 0,
                  top: (line() - 1) / 2,
                  width: size() * 0.34,
                }
              : {
                  transform: [{ translateX: -size() * 0.74 }, { scaleX: 1.55 }, { scaleY: 0.4 }],
                })),
        },
        link: { color: getToken().info.text },
        code: {
          ...codeFace,
          ...(macDesktop && { letterSpacing: size() * 0.011 }),
          fontSize: size() * 0.875,
          fontFamily: fontFamilyCode,
          // TextView folds the inline box into one run. Reserve both the
          // 0.4em padding and 0.25em outside space when breaking lines.
          paddingHorizontal: size() * 0.875 * (codeMargin() ? 0.4 : 0.65) + 1,
          borderWidth: 1,
          borderColor: getToken().fillQuaternary,
          paddingVertical: size() * 0.875 * 0.1 + 1,
          backgroundColor: getToken().fillSecondary,
          borderRadius: size() * 0.875 * 0.25,
        },
        codeBlockCode: {
          ...codeFace,
          fontFamily: fontFamilyCode,
          fontSize: size() * 0.875,
          lineHeight: size() * 1.4,
        },
        codeBlock: {
          backgroundColor: getToken().fillTertiary,
          borderRadius: getToken().radius,
          padding: 10,
        },
        ...p.styles,
      }}
    />
  );
}

export interface StatisticProps extends Omit<ViewProps, 'children'> {
  formatter?: (value: number | string | undefined) => string;
  loading?: boolean;
  precision?: number;
  prefix?: string;
  suffix?: string;
  title?: string;
  value?: number | string;
}

export function Statistic(props: StatisticProps) {
  const [p, rest] = split(props, [
    'title',
    'value',
    'loading',
    'prefix',
    'suffix',
    'precision',
    'formatter',
  ]);
  const format = () => {
    if (p.formatter) return p.formatter(p.value);
    if (p.value == null) return '';
    if (typeof p.value === 'string' && !/^-?\d+(\.\d+)?$/.test(p.value)) return p.value;
    const number = Number(p.value);
    if (!Number.isFinite(number) || (p.precision === undefined && String(number).includes('e')))
      return String(number);
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: p.precision,
      maximumFractionDigits: p.precision ?? 20,
    }).format(number);
  };
  return (
    <Flexbox gap={4} {...rest}>
      {p.title && (
        <InlineText color={getToken().muted} lineHeight={21}>
          {p.title}
        </InlineText>
      )}
      {p.loading ? (
        <Skeleton height={30} width={96} />
      ) : (
        <Flexbox horizontal align="baseline" gap={4}>
          {p.prefix && (
            <InlineText color={getToken().secondary} lineHeight={17.5}>
              {p.prefix}
            </InlineText>
          )}
          <InlineText
            fontSize={24}
            lineHeight={30}
            style={{ fontVariant: 'tabular-nums' }}
            weight={600}
          >
            {format()}
          </InlineText>
          {p.suffix && (
            <InlineText color={getToken().secondary} lineHeight={17.5}>
              {p.suffix}
            </InlineText>
          )}
        </Flexbox>
      )}
    </Flexbox>
  );
}

export interface DiffStatProps extends Omit<ViewProps, 'children'> {
  additions?: number;
  deletions?: number;
  hideZero?: boolean;
  kind?: 'added' | 'deleted' | 'modified' | 'renamed';
}

export function DiffStat(props: DiffStatProps) {
  const [p, rest] = split(props, ['additions', 'deletions', 'hideZero', 'kind']);
  const tones = {
    added: 'success',
    deleted: 'error',
    modified: 'info',
    renamed: 'warning',
  } as const;
  const counts = () => !!(p.additions || p.deletions);
  return () =>
    !counts() && !p.kind ? null : (
      <Flexbox horizontal align="center" gap={6} {...rest}>
        {p.kind && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: getToken()[tones[p.kind]].base,
            }}
          />
        )}
        {counts() && (!p.hideZero || !!p.additions) && (
          <Text color={getToken().success.base} fontSize={12}>
            +{p.additions ?? 0}
          </Text>
        )}
        {counts() && (!p.hideZero || !!p.deletions) && (
          <Text color={getToken().error.base} fontSize={12}>
            −{p.deletions ?? 0}
          </Text>
        )}
      </Flexbox>
    );
}
