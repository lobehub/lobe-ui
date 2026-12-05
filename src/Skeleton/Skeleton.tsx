'use client';

import clsx from 'clsx';
import { type FC } from 'react';

import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { skeletonClasses } from './stable';
import { styles } from './style';
import type { SkeletonProps } from './type';

type StyleArg = Parameters<typeof styleProps>[0];

const CHART_BARS = [40, 65, 50, 80, 58, 90, 72];
const CARD_LINES = ['33.333%', '100%', '80%'];

export const SkeletonImpl: FC<Omit<SkeletonProps, 'lines' | 'type'> & { xstyle?: StyleArg }> = ({
  animated = true,
  width,
  height,
  radius,
  className,
  style,
  xstyle,
  ...rest
}) => (
  <div
    style={{ borderRadius: radius, height, width, ...style }}
    className={
      styleProps(
        [styles.base, animated && styles[animated === true ? 'fade' : animated], xstyle],
        clsx(skeletonClasses(), className),
      ).className
    }
    {...toDataAttributes({ animated: animated === true ? 'fade' : animated })}
    {...rest}
  />
);

SkeletonImpl.displayName = 'Skeleton';

const Skeleton: FC<SkeletonProps> = (rawProps) => {
  const [props, skin] = useSkin('skeleton', rawProps);
  const {
    animated,
    className,
    height,
    lines = 3,
    radius,
    style,
    type = 'block',
    width,
    ...rest
  } = props;

  if (type === 'block')
    return (
      <SkeletonImpl
        animated={animated}
        className={className}
        height={height}
        radius={radius}
        style={style}
        width={width}
        xstyle={skin.root}
        {...rest}
      />
    );

  const part = (
    element: 'avatar' | 'bar' | 'line',
    key: number,
    xstyle: StyleArg,
    partStyle?: SkeletonProps['style'],
  ) => (
    <SkeletonImpl
      animated={animated}
      className={skeletonClasses(element)}
      key={key}
      style={partStyle}
      xstyle={xstyle}
    />
  );

  const root = (rootStyle: StyleArg) => ({
    'aria-hidden': true,
    ...rest,
    ...toDataAttributes({ type }),
    ...styleProps([rootStyle, skin.root], clsx(skeletonClasses(), className), {
      height,
      width,
      ...style,
    }),
  });

  if (type === 'chart')
    return (
      <div {...root([styles.surface, styles.chart])}>
        {CHART_BARS.map((h, i) => part('bar', i, [styles.bar, skin.bar], { height: `${h}%` }))}
      </div>
    );

  if (type === 'card')
    return (
      <div {...root([styles.surface, styles.card])}>
        {part('avatar', 0, [styles.cardAvatar, skin.avatar])}
        <div {...styleProps([styles.body, skin.body], skeletonClasses('body'))}>
          {CARD_LINES.map((w, i) => part('line', i, [styles.line, skin.line], { width: w }))}
        </div>
      </div>
    );

  const count = Math.max(1, Math.floor(lines));
  return (
    <div {...root(styles.lines)}>
      {Array.from({ length: count }, (_, i) =>
        part('line', i, [styles.line, skin.line], { width: i === count - 1 ? '60%' : '100%' }),
      )}
    </div>
  );
};

Skeleton.displayName = 'Skeleton';

export default Skeleton;
