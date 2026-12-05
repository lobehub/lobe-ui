'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import { memo, useMemo } from 'react';

import Icon from '@/Icon';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { progressClasses } from './stable';
import {
  circleDiameterMap,
  circleInfoStyles,
  circleStrokeMap,
  fillMinStyles,
  fillStyles,
  statusColor,
  styles,
  trackHeightStyles,
} from './style';
import type { ProgressProps } from './type';

const Progress = memo<ProgressProps>((rawProps) => {
  const [props, skin] = useSkin('progress', rawProps);
  const {
    caption,
    className,
    format,
    label,
    percent,
    ref,
    segments = 20,
    showInfo = true,
    showStatusIcon = true,
    size = 'middle',
    status = 'normal',
    strokeColor,
    strokeWidth,
    style,
    type = 'line',
    variant = 'line',
    ...rest
  } = props;
  const clamped = Math.min(100, Math.max(0, percent));
  const fillStyle = strokeColor ? undefined : fillStyles[status];
  const fillColor = strokeColor ? { backgroundColor: strokeColor } : undefined;
  const hasCaption = caption != null && caption !== false;

  const info = useMemo(() => {
    const iconColor = strokeColor ? { color: strokeColor } : undefined;
    if (showStatusIcon && status === 'success')
      return (
        <Icon
          className={styleProps(!strokeColor && styles.iconSuccess).className}
          icon={Check}
          size={14}
          style={iconColor}
        />
      );
    if (showStatusIcon && status === 'exception')
      return (
        <Icon
          className={styleProps(!strokeColor && styles.iconException).className}
          icon={X}
          size={14}
          style={iconColor}
        />
      );
    return format ? format(clamped) : `${clamped}%`;
  }, [status, showStatusIcon, format, clamped, strokeColor]);

  const ariaValueText = useMemo(() => {
    if (!format) return undefined;
    const value = format(clamped);
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
  }, [format, clamped]);

  const rootProps = {
    ...toDataAttributes({
      size: typeof size === 'string' ? size : undefined,
      status,
      type,
      variant: type === 'circle' ? undefined : variant,
    }),
    'aria-valuemax': 100,
    'aria-valuemin': 0,
    'aria-valuenow': clamped,
    'aria-valuetext': ariaValueText,
    'ref': ref,
    'role': 'progressbar' as const,
    ...rest,
  };
  const rootClassName = clsx(progressClasses(), className);

  if (type === 'circle') {
    const isPreset = typeof size === 'string';
    const diameter = isPreset
      ? circleDiameterMap[size as 'small' | 'middle' | 'large']
      : (size as number);
    const stroke =
      strokeWidth ??
      (isPreset
        ? circleStrokeMap[size as 'small' | 'middle' | 'large']
        : Math.max(2, Math.round((diameter * 3) / 40)));
    const radius = strokeWidth === undefined ? diameter / 2 - stroke : (diameter - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - clamped / 100);

    return (
      <div {...styleProps([styles.circleRoot, skin.root], rootClassName, style)} {...rootProps}>
        <div {...styleProps([styles.ring, skin.ring], progressClasses('ring'))}>
          <svg
            {...stylex.props(styles.circleSvg)}
            height={diameter}
            viewBox={`0 0 ${diameter} ${diameter}`}
            width={diameter}
          >
            <circle
              {...styleProps([styles.circleTrack, skin.track], progressClasses('track'))}
              cx={diameter / 2}
              cy={diameter / 2}
              r={radius}
              strokeWidth={stroke}
            />
            <circle
              {...styleProps([styles.circleBar, skin.bar], progressClasses('bar'))}
              cx={diameter / 2}
              cy={diameter / 2}
              fill="none"
              r={radius}
              stroke={strokeColor ?? statusColor[status]}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              strokeWidth={stroke}
            />
          </svg>
          {showInfo && diameter >= 40 && (
            <span
              {...styleProps(
                [
                  styles.circleInfo,
                  isPreset && circleInfoStyles[size as 'large' | 'middle'],
                  skin.info,
                ],
                progressClasses('info'),
                isPreset ? undefined : { fontSize: Math.round(diameter * 0.15 + 6) },
              )}
            >
              {info}
            </span>
          )}
        </div>
        {(label != null || hasCaption) && (
          <div {...styleProps([styles.circleMeta, skin.meta], progressClasses('meta'))}>
            {label != null && (
              <span {...styleProps([styles.circleLabel, skin.label], progressClasses('label'))}>
                {label}
              </span>
            )}
            {hasCaption && (
              <span {...styleProps([styles.caption, skin.caption], progressClasses('caption'))}>
                {caption}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  const sizeStyle = typeof size === 'number' ? { height: size } : undefined;
  const heightStyle = (family: 'line' | 'block') =>
    typeof size === 'number' ? undefined : trackHeightStyles[family][size];
  const infoNode = showInfo && (
    <span {...styleProps([styles.rowInfo, skin.info], progressClasses('info'))}>{info}</span>
  );

  if (variant === 'segments') {
    const filled = Math.round((segments * clamped) / 100);

    return (
      <div {...styleProps([styles.rowRoot, skin.root], rootClassName, style)} {...rootProps}>
        <div
          {...styleProps(
            [styles.segments, heightStyle('block'), skin.track],
            progressClasses('track'),
            sizeStyle,
          )}
        >
          {Array.from({ length: segments }, (_, index) => (
            <span
              key={index}
              {...toDataAttributes({ filled: index < filled })}
              {...styleProps(
                [styles.segment, index < filled && fillStyle],
                progressClasses('segment'),
                index < filled ? fillColor : undefined,
              )}
            />
          ))}
        </div>
        {infoNode}
      </div>
    );
  }

  if (variant === 'inset') {
    return (
      <div {...styleProps([styles.rowRoot, skin.root], rootClassName, style)} {...rootProps}>
        <div
          {...styleProps(
            [styles.split, heightStyle('block'), skin.track],
            progressClasses('track'),
            sizeStyle,
          )}
        >
          {clamped > 0 && (
            <span
              {...styleProps(
                [
                  styles.splitFill,
                  fillStyle,
                  typeof size === 'string' && fillMinStyles[size],
                  status === 'active' && styles.barActive,
                  skin.bar,
                ],
                progressClasses('bar'),
                {
                  ...fillColor,
                  minWidth: typeof size === 'number' ? size : undefined,
                  width: clamped === 100 ? '100%' : `calc((100% - 3px) * ${clamped / 100})`,
                },
              )}
            />
          )}
          {clamped < 100 && <span {...styleProps(styles.splitRest, progressClasses('rest'))} />}
        </div>
        {infoNode}
      </div>
    );
  }

  return (
    <div {...styleProps([styles.lineRoot, skin.root], rootClassName, style)} {...rootProps}>
      {(label || showInfo) && (
        <div {...styleProps([styles.lineMeta, skin.meta], progressClasses('meta'))}>
          <span {...styleProps(skin.label, progressClasses('label'))}>{label}</span>
          {showInfo && (
            <span {...styleProps([styles.lineValue, skin.info], progressClasses('info'))}>
              {info}
            </span>
          )}
        </div>
      )}
      <div
        {...styleProps(
          [styles.lineTrack, heightStyle('line'), skin.track],
          progressClasses('track'),
          sizeStyle,
        )}
      >
        <div
          {...styleProps(
            [
              styles.bar,
              fillStyle,
              variant === 'line' && status === 'active' && styles.barActive,
              skin.bar,
            ],
            progressClasses('bar'),
            { ...fillColor, width: `${clamped}%` },
          )}
        />
      </div>
      {hasCaption && (
        <span {...styleProps([styles.caption, skin.caption], progressClasses('caption'))}>
          {caption}
        </span>
      )}
    </div>
  );
});

Progress.displayName = 'Progress';

export default Progress;
