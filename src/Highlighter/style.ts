import './style.css';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';

import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { stylish } from '@/styles/stylex/stylish';

import { highlighterMarker } from './marker.stylex';
import type { HighlighterProps } from './type';

export const actionsHoverCls = 'lobe-highlighter-actions';
export const langHoverCls = 'lobe-highlighter-lang';
export const expandCls = 'lobe-highlighter-body-expand';

export const styles = stylex.create({
  content: {
    height: '100%',
  },
  panelActions: {
    transition: `opacity 0.2s ${cssVar.motionEaseInOut}`,
    opacity: { default: 0, [stylex.when.ancestor(':hover', highlighterMarker)]: 1 },
  },
  title: {
    transition: `opacity, grayscale 0.2s ${cssVar.motionEaseInOut}`,
    filter: {
      default: 'grayscale(100%)',
      [stylex.when.ancestor(':hover', highlighterMarker)]: 'grayscale(0%)',
    },
    opacity: { default: 0.5, [stylex.when.ancestor(':hover', highlighterMarker)]: 1 },
  },
  titleText: {
    overflow: 'hidden',
    color: cssVar.colorText,
    fontSize: 13,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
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
  header: {
    position: 'relative',
  },
  headerToggle: {
    cursor: 'pointer',
  },
  headerFilled: {
    backgroundColor: 'transparent',
  },
  root: {
    borderRadius: cssVar.borderRadius,
    overflow: 'hidden',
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

export const headerStyles = (variant: Variant = 'filled', collapsible = true) => [
  styles.header,
  collapsible && styles.headerToggle,
  variant === 'filled' && styles.headerFilled,
];

export const headerFlexProps = (variant: Variant = 'filled') => ({
  padding: 4,
  paddingInline: variant === 'borderless' ? 0 : undefined,
});

export const bodyStyles = (expand: boolean, variant: Variant = 'filled') => [
  styles.body,
  expand ? variant !== 'borderless' && styles.bodyDivider : styles.bodyCollapsed,
];
