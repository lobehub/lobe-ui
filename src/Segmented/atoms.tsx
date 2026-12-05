'use client';

import './style.css';

import { Toggle as BaseUIToggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseUIToggleGroup } from '@base-ui/react/toggle-group';
import clsx from 'clsx';
import { type ComponentProps, type CSSProperties, type FC, type ReactNode } from 'react';

import type { SkinStyle } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { segmentedMarker } from './marker.stylex';
import { segmentedClasses } from './stable';
import { styles } from './style';
import type { SegmentedSize, SegmentedVariant } from './type';

const listVariantStyles = { filled: styles.listFilled, outlined: styles.listOutlined };

const itemSizeStyles = {
  large: styles.itemLarge,
  middle: styles.itemMiddle,
  small: styles.itemSmall,
};

export type SegmentedRootProps<Value extends string = string> = Omit<
  ComponentProps<typeof BaseUIToggleGroup<Value>>,
  'className' | 'render'
> & {
  block?: boolean;
  className?: string;
  glass?: boolean;
  shadow?: boolean;
  variant?: SegmentedVariant;
};

type Skinned<P> = P & { xstyle?: SkinStyle };

export const SegmentedRoot = <Value extends string = string>({
  block = false,
  className,
  glass = false,
  shadow = false,
  variant = 'filled',
  xstyle,
  ...rest
}: Skinned<SegmentedRootProps<Value>>) => {
  return (
    <BaseUIToggleGroup<Value>
      data-variant={variant}
      {...toDataAttributes({ block, glass, shadow })}
      className={
        styleProps(
          [
            segmentedMarker,
            styles.list,
            block && styles.listBlock,
            glass && styles.listGlass,
            shadow && styles.listShadow,
            listVariantStyles[variant],
            xstyle,
          ],
          clsx(segmentedClasses(), className),
        ).className
      }
      {...rest}
    />
  );
};

SegmentedRoot.displayName = 'SegmentedRoot';

export type SegmentedItemProps<Value extends string = string> = Omit<
  ComponentProps<typeof BaseUIToggle<Value>>,
  'className' | 'render'
> & {
  block?: boolean;
  className?: string;
  size?: SegmentedSize;
};

export const SegmentedItem = <Value extends string = string>({
  block = false,
  className,
  size = 'middle',
  xstyle,
  ...rest
}: Skinned<SegmentedItemProps<Value>>) => {
  return (
    <BaseUIToggle<Value>
      className={
        styleProps(
          [styles.item, focusRing.info, block && styles.itemBlock, itemSizeStyles[size], xstyle],
          clsx(segmentedClasses('item'), className),
        ).className
      }
      {...rest}
    />
  );
};

SegmentedItem.displayName = 'SegmentedItem';

interface SimpleSpanProps {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const SegmentedItemIcon: FC<SimpleSpanProps> = ({ children, className, style }) => (
  <span {...styleProps(styles.itemIcon, clsx(segmentedClasses('item-icon'), className), style)}>
    {children}
  </span>
);
SegmentedItemIcon.displayName = 'SegmentedItemIcon';

export const SegmentedItemLabel: FC<SimpleSpanProps> = ({ children, className, style }) => (
  <span {...styleProps(styles.itemLabel, clsx(segmentedClasses('item-label'), className), style)}>
    {children}
  </span>
);
SegmentedItemLabel.displayName = 'SegmentedItemLabel';

export interface SegmentedIndicatorProps {
  className?: string;
  style?: CSSProperties;
}

export const SegmentedIndicator: FC<Skinned<SegmentedIndicatorProps>> = ({
  className,
  style,
  xstyle,
}) => (
  <span
    aria-hidden
    {...styleProps(
      [styles.indicator, xstyle],
      clsx('lobe-segmented-indicator', segmentedClasses('indicator'), className),
      style,
    )}
  />
);
SegmentedIndicator.displayName = 'SegmentedIndicator';
