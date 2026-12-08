'use client';

import { type CSSProperties, type ElementType, type FC, memo } from 'react';

import type { FlexBasicProps } from './type';
import { getCssValue, getFlexDirection, isHorizontal, isSpaceDistribution } from './utils';

const FlexBasic: FC<FlexBasicProps> = ({
  visible,
  flex,
  gap,
  direction,
  horizontal,
  align,
  justify,
  distribution,
  height,
  width,
  allowShrink,
  padding,
  paddingInline,
  paddingBlock,
  prefixCls,
  as: Container = 'div' as ElementType,
  className,
  style,
  children,
  wrap,
  ref,
  ...props
}) => {
  const justifyContent = justify || distribution;

  const calcWidth = () => {
    if (isHorizontal(direction, horizontal) && !width && isSpaceDistribution(justifyContent))
      return '100%';

    return getCssValue(width);
  };
  const finalWidth = calcWidth();

  const cssVars: Record<string, string | number> = {
    ...(flex !== undefined ? { '--lobe-flex': String(flex) } : {}),
    ...(direction || horizontal
      ? { '--lobe-flex-direction': getFlexDirection(direction, horizontal) }
      : {}),
    ...(wrap !== undefined ? { '--lobe-flex-wrap': wrap } : {}),
    ...(justifyContent !== undefined ? { '--lobe-flex-justify': justifyContent } : {}),
    ...(align !== undefined ? { '--lobe-flex-align': align } : {}),
    ...(finalWidth !== undefined ? { '--lobe-flex-width': finalWidth } : {}),
    ...(height !== undefined ? { '--lobe-flex-height': getCssValue(height) } : {}),
    ...(padding !== undefined ? { '--lobe-flex-padding': getCssValue(padding) } : {}),
    ...(paddingInline !== undefined
      ? { '--lobe-flex-padding-inline': getCssValue(paddingInline) }
      : {}),
    ...(paddingBlock !== undefined
      ? { '--lobe-flex-padding-block': getCssValue(paddingBlock) }
      : {}),
    ...(gap !== undefined ? { '--lobe-flex-gap': getCssValue(gap) } : {}),
  };

  const mergedStyle: CSSProperties = {
    ...(cssVars as CSSProperties),
    ...(allowShrink ? { minWidth: 0 } : {}),
    ...style,
  };

  const baseClassName = 'lobe-flex';
  const mergedClassName = [
    baseClassName,
    paddingBlock !== undefined ? `${baseClassName}-padding-block` : undefined,
    paddingInline !== undefined ? `${baseClassName}-padding-inline` : undefined,
    visible === false ? `${baseClassName}-hidden` : undefined,
    prefixCls ? `${prefixCls}-flex` : undefined,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Container ref={ref} {...props} className={mergedClassName} style={mergedStyle}>
      {children}
    </Container>
  );
};

export default memo(FlexBasic);
