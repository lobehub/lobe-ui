'use client';

import { Slider as BaseSlider } from '@base-ui/react/slider';
import clsx from 'clsx';
import { memo, useId, useState } from 'react';

import { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';

import { sliderMarker } from './marker.stylex';
import { sliderClasses } from './stable';
import { styles } from './style';
import type { SliderProps } from './type';

const Slider = memo<SliderProps>((rawProps) => {
  const [props, skin] = useSkin('slider', rawProps);
  const {
    className,
    classNames,
    styles: customStyles,
    style,
    defaultValue,
    label,
    min = 0,
    onChange,
    onChangeComplete,
    unit,
    value,
    ...rest
  } = props;
  const labelId = useId();
  const [inner, setInner] = useState(defaultValue ?? min);
  const hasHeader = label != null || unit != null;

  const slider = (
    <BaseSlider.Root
      aria-labelledby={label == null ? undefined : labelId}
      defaultValue={defaultValue}
      min={min}
      value={value}
      onValueCommitted={(next) => onChangeComplete?.(next as number)}
      onValueChange={(next) => {
        setInner(next as number);
        onChange?.(next as number);
      }}
      {...rest}
      {...styleProps(
        [sliderMarker, styles.root, skin.root],
        hasHeader ? undefined : clsx(sliderClasses(), className),
        hasHeader ? undefined : style,
      )}
    >
      <BaseSlider.Control
        {...styleProps(
          [styles.control, skin.control],
          clsx(sliderClasses('control'), classNames?.control),
          customStyles?.control,
        )}
      >
        <BaseSlider.Track
          {...styleProps(
            [styles.track, skin.track],
            clsx(sliderClasses('track'), classNames?.track),
            customStyles?.track,
          )}
        >
          <BaseSlider.Indicator
            {...styleProps(
              [styles.indicator, skin.indicator],
              clsx(sliderClasses('indicator'), classNames?.indicator),
              customStyles?.indicator,
            )}
          />
          <BaseSlider.Thumb
            {...styleProps(
              [styles.thumb, focusRing.info, skin.thumb],
              clsx(sliderClasses('thumb'), classNames?.thumb),
              customStyles?.thumb,
            )}
          />
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );

  if (!hasHeader) return slider;

  return (
    <div {...styleProps([styles.field, skin.field], clsx(sliderClasses(), className), style)}>
      <div {...styleProps([styles.header, skin.header], sliderClasses('header'))}>
        {label == null ? (
          <span />
        ) : (
          <span id={labelId} {...styleProps([styles.label, skin.label], sliderClasses('label'))}>
            {label}
          </span>
        )}
        <span {...styleProps([styles.value, skin.value], sliderClasses('value'))}>
          {value ?? inner}
          {unit == null ? null : <> {unit}</>}
        </span>
      </div>
      {slider}
    </div>
  );
});

Slider.displayName = 'Slider';

export default Slider;
