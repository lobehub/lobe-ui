'use client';

import { Radio as BaseRadio } from '@base-ui/react/radio';
import clsx from 'clsx';
import { type CSSProperties, memo, use } from 'react';

import { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import Text from '@/Text';
import { toDataAttributes } from '@/utils/bem';

import { RadioItemContext } from './context';
import { radioClasses } from './stable';
import { styles } from './style';
import type { RadioProps } from './type';

const Radio = memo<RadioProps>((rawProps) => {
  const [props, skin] = useSkin('radio', rawProps);
  const {
    size: sizeProp,
    backgroundColor,
    children,
    className,
    classNames,
    styles: customStyles,
    style,
    textProps,
    disabled,
    ...rest
  } = props;
  const item = use(RadioItemContext);

  const size = sizeProp ?? 16;
  const customSize = sizeProp !== undefined;
  const dotStyle: CSSProperties = {
    ...(customSize && { height: size, width: size }),
    ...(backgroundColor ? { '--lobe-radio-bg': backgroundColor } : {}),
    ...(children ? {} : style),
    ...customStyles?.radio,
  };

  const dot = (
    <BaseRadio.Root
      disabled={disabled}
      {...rest}
      {...styleProps(
        [styles.root, focusRing.info, !customSize && styles.defaultSize, skin.radio],
        clsx(
          !children && radioClasses(),
          radioClasses('radio'),
          children ? classNames?.radio : className,
          classNames?.radio,
        ),
        dotStyle,
      )}
    >
      <BaseRadio.Indicator
        {...styleProps(
          [styles.indicator, !customSize && styles.defaultIndicator, skin.indicator],
          radioClasses('indicator'),
          customSize
            ? { height: Math.round(size * 0.375), width: Math.round(size * 0.375) }
            : undefined,
        )}
      />
    </BaseRadio.Root>
  );

  if (!children) return dot;

  return (
    <label
      {...toDataAttributes({ optionVariant: item?.optionVariant })}
      {...styleProps(
        [styles.label, skin.wrapper, item?.itemStyle],
        clsx(radioClasses(), className, classNames?.wrapper),
        {
          ...(customSize && { gap: Math.floor(size / 2) }),
          ...style,
          ...customStyles?.wrapper,
        },
      )}
    >
      {dot}
      <Text
        as={'span'}
        className={clsx(radioClasses('text'), classNames?.text)}
        style={customStyles?.text}
        {...textProps}
        type={disabled ? 'secondary' : textProps?.type}
      >
        {children}
      </Text>
    </label>
  );
});

Radio.displayName = 'Radio';

export default Radio;
