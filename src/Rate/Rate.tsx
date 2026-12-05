'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { Star } from 'lucide-react';
import { type CSSProperties, type KeyboardEvent, memo, type ReactNode, useState } from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import rateMessages from '@/i18n/resources/en/rate';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { rateClasses } from './stable';
import { styles } from './style';
import type { RateCharacterPart, RateProps } from './type';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const formatValue = (value: number) => String(Math.round(value * 100) / 100);

const countFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const Rate = memo<RateProps>((rawProps) => {
  const [props, skin] = useSkin('rate', rawProps);
  const {
    allowHalf = false,
    character,
    className,
    color,
    count = 5,
    defaultValue = 0,
    disabled = false,
    gap,
    label: caption,
    onChange,
    onKeyDown,
    onPointerLeave,
    readOnly = false,
    reviewCount,
    showValue = false,
    size,
    style,
    value,
    ...rest
  } = props;
  const { t } = useTranslation(rateMessages);
  const [mergedValue, setMergedValue] = useControlledState(defaultValue, { onChange, value });
  const [hoverValue, setHoverValue] = useState<number | null>(null);

  const interactive = !readOnly && !disabled;
  const step = allowHalf ? 0.5 : 1;
  const shown = clamp(mergedValue, 0, count);
  const displayValue = clamp(hoverValue ?? mergedValue, 0, count);
  const label = `${formatValue(shown)} out of ${count}`;
  const hasField = caption != null || showValue || reviewCount != null;

  const renderIcon = (index: number, part: RateCharacterPart): ReactNode =>
    typeof character === 'function'
      ? character({ index, part })
      : (character ?? <Star fill="currentColor" size="1em" />);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (!interactive || event.defaultPrevented) return;

    const next = {
      ArrowDown: mergedValue - step,
      ArrowLeft: mergedValue - step,
      ArrowRight: mergedValue + step,
      ArrowUp: mergedValue + step,
      End: count,
      Home: 0,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setMergedValue(clamp(Math.round(next / step) * step, 0, count));
  };

  const a11yProps = readOnly
    ? { 'aria-label': label, 'role': 'img' }
    : {
        'aria-disabled': disabled || undefined,
        'aria-valuemax': count,
        'aria-valuemin': 0,
        'aria-valuenow': mergedValue,
        'aria-valuetext': label,
        'role': 'slider',
        'tabIndex': disabled ? -1 : 0,
      };

  const stars = (
    <div
      onKeyDown={handleKeyDown}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHoverValue(null);
      }}
      {...a11yProps}
      {...rest}
      {...(hasField ? undefined : toDataAttributes({ allowHalf }))}
      {...styleProps(
        [styles.root, skin.root],
        hasField ? rateClasses('stars') : clsx(rateClasses(), className),
        {
          ...(size !== undefined && { '--lobe-rate-size': `${size}px` }),
          ...(color !== undefined && { '--lobe-rate-color': color }),
          ...(gap !== undefined && { gap }),
          ...(hasField ? undefined : style),
        } as CSSProperties,
      )}
    >
      {Array.from({ length: count }, (_, index) => {
        const fill = clamp(displayValue - index, 0, 1);
        const targets = allowHalf ? [index + 0.5, index + 1] : [index + 1];

        return (
          <span
            aria-hidden="true"
            data-index={index}
            key={index}
            {...styleProps(
              [styles.star, interactive && styles.starInteractive, skin.star],
              rateClasses('star'),
            )}
          >
            <span {...styleProps([styles.icon, styles.empty, skin.empty], rateClasses('empty'))}>
              {renderIcon(index, 'empty')}
            </span>
            <span
              {...styleProps([styles.fill, skin.fill], rateClasses('fill'), {
                width: `${fill * 100}%`,
              })}
            >
              <span {...stylex.props(styles.icon)}>{renderIcon(index, 'fill')}</span>
            </span>
            {interactive &&
              targets.map((target) => (
                <span
                  key={target}
                  {...stylex.props(styles.half, !allowHalf && styles.halfFull)}
                  data-half={target % 1 === 0 && allowHalf ? 'end' : 'start'}
                  data-value={target}
                  onClick={() => setMergedValue(target)}
                  onPointerEnter={() => setHoverValue(target)}
                />
              ))}
          </span>
        );
      })}
    </div>
  );

  if (!hasField) return stars;

  return (
    <div
      {...toDataAttributes({ allowHalf })}
      {...styleProps([styles.field, skin.field], clsx(rateClasses(), className), style)}
    >
      {caption != null && (
        <span {...styleProps([styles.label, skin.label], rateClasses('label'))}>{caption}</span>
      )}
      <div {...styleProps([styles.row, skin.row], rateClasses('row'))}>
        {stars}
        {showValue && (
          <span {...styleProps([styles.value, skin.value], rateClasses('value'))}>
            {shown.toFixed(1)}
          </span>
        )}
        {reviewCount != null && (
          <span {...styleProps([styles.count, skin.count], rateClasses('count'))}>
            {t('rate.reviews').replace('{count}', countFormat.format(reviewCount))}
          </span>
        )}
      </div>
    </div>
  );
});

Rate.displayName = 'Rate';

export default Rate;
