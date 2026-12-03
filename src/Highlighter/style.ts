import './style.css';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';

import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { stylish } from '@/styles/stylex/stylish';

import type { HighlighterProps } from './type';

export const actionsHoverCls = 'lobe-highlighter-actions';
export const langHoverCls = 'lobe-highlighter-lang';
export const expandCls = 'lobe-highlighter-body-expand';

export const styles = stylex.create({
  content: {
    height: '100%',
  },
  langSelect: {
    maxWidth: 240,
    width: '100%',
  },
  actions: {
    insetBlockStart: 8,
    insetInlineEnd: 8,
    opacity: 0,
    position: 'absolute',
    zIndex: 2,
  },
  body: {
    overflow: 'hidden',
    transition: `opacity 0.25s ${cssVar.motionEaseOut}`,
  },
  bodyCollapsed: {
    opacity: 0,
  },
  bodyDivider: {
    borderBlockStartColor: cssVar.colorFillQuaternary,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
  },
  filled: {
    backgroundColor: cssVar.colorFillQuaternary,
  },
  /* Sticky so the copy button stays reachable while a long block scrolls past. */
  header: {
    cursor: 'pointer',
    insetBlockStart: 0,
    position: 'sticky',
    zIndex: 3,
  },
  /* Opaque: code scrolls underneath a stuck header. The fill is layered over the container
     colour so the header still reads as part of the filled block. */
  headerFilled: {
    backgroundColor: cssVar.colorBgContainer,
    backgroundImage: `linear-gradient(${cssVar.colorFillQuaternary}, ${cssVar.colorFillQuaternary})`,
  },
  headerOpaque: {
    backgroundColor: cssVar.colorBgContainer,
  },
  /* `clip` rather than `hidden`: a hidden root is a scroll container, which would pin the
     sticky header to the block itself instead of the page scroller. */
  root: {
    borderRadius: cssVar.borderRadius,
    overflow: 'clip',
    transition: `background-color 100ms ${cssVar.motionEaseOut}`,
    position: 'relative',
    width: '100%',
  },
  shadow: {
    boxShadow: `0 1px 0 -1px ${cssVar.colorBorder}, 0 1px 2px -0.5px ${cssVar.colorBorder}, 0 2px 2px -1px ${cssVar.colorBorderSecondary}, 0 3px 6px -4px ${cssVar.colorBorderSecondary}`,
  },
});

type Variant = NonNullable<HighlighterProps['variant']>;

const variantStyles = {
  a2ui: stylish.variantBorderlessWithoutHover,
  borderless: stylish.variantBorderlessWithoutHover,
  filled: [stylish.variantFilledWithoutHover, styles.filled],
  outlined: stylish.variantOutlinedWithoutHover,
};

export const rootStyles = ({
  shadow,
  variant = 'filled',
}: {
  shadow?: boolean;
  variant?: Variant;
}) => [styles.root, variantStyles[variant], shadow && styles.shadow];

export const rootClassName = (wrap?: boolean, className?: string) =>
  clsx('lobe-highlighter', wrap ? 'lobe-highlighter-wrap' : 'lobe-highlighter-nowrap', className);

export const headerStyles = (variant: Variant = 'filled') => [
  styles.header,
  variant === 'filled' ? styles.headerFilled : styles.headerOpaque,
];

export const headerFlexProps = (variant: Variant = 'filled') => ({
  padding: 4,
  paddingInline: variant === 'borderless' ? 0 : undefined,
});

export const bodyStyles = (expand: boolean, variant: Variant = 'filled') => [
  styles.body,
  expand ? variant !== 'borderless' && styles.bodyDivider : styles.bodyCollapsed,
];
