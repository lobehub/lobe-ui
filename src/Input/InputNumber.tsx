'use client';

import { NumberField } from '@base-ui/react/number-field';
import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { memo } from 'react';

import common from '@/i18n/resources/en/common';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import { styleProps } from '@/styles/stylex/props';
import { useThemeMode } from '@/styles/theme/scope';
import { toDataAttributes } from '@/utils/bem';

import { isPressEnter } from './pressEnter';
import { inputNumberClasses } from './stable';
import { inputRootStyles, styles } from './style';
import type { InputNumberProps } from './type';

const controlIconSize = { large: 13, middle: 12, small: 10 } as const;

const InputNumber = memo<InputNumberProps>(
  ({
    ref,
    className,
    classNames,
    styles: customStyles,
    style,
    variant,
    shadow,
    size = 'middle',
    controls = true,
    changeOnWheel,
    onChange,
    placeholder,
    format,
    precision,
    prefix,
    suffix,
    onPressEnter,
    ...rest
  }) => {
    const { t } = useTranslation(common);
    const { isDarkMode } = useThemeMode();
    const mergedVariant = variant || (isDarkMode ? 'filled' : 'outlined');
    const controlProps = stylex.props(
      styles.numberControl,
      size === 'small' && styles.numberControlSmall,
      size === 'large' && styles.numberControlLarge,
    );
    const mergedFormat =
      precision === undefined
        ? format
        : { ...format, maximumFractionDigits: precision, minimumFractionDigits: precision };

    return (
      <NumberField.Root
        allowWheelScrub={changeOnWheel}
        data-variant={mergedVariant}
        format={mergedFormat}
        onValueChange={onChange}
        {...toDataAttributes({ shadow, size })}
        {...rest}
        {...styleProps(
          inputRootStyles({ shadow, size, variant: mergedVariant }),
          clsx(inputNumberClasses(), className),
          style,
        )}
      >
        {prefix && <span {...styleProps(styles.slot, inputNumberClasses('prefix'))}>{prefix}</span>}
        <NumberField.Input
          placeholder={placeholder}
          ref={ref}
          onKeyDown={(event) => {
            if (isPressEnter(event)) onPressEnter?.(event);
          }}
          {...styleProps(
            [styles.input, styles.numberInput],
            clsx(inputNumberClasses('input'), classNames?.input),
            customStyles?.input,
          )}
        />
        {suffix && <span {...styleProps(styles.slot, inputNumberClasses('suffix'))}>{suffix}</span>}
        {controls && (
          <div
            {...styleProps(
              [styles.numberControls, size === 'small' && styles.numberControlsSmall],
              inputNumberClasses('controls'),
            )}
          >
            <NumberField.Increment
              {...controlProps}
              aria-label={t('common.increase')}
              className={clsx(controlProps.className, inputNumberClasses('increment'))}
            >
              <Icon icon={ChevronUp} size={controlIconSize[size]} />
            </NumberField.Increment>
            <NumberField.Decrement
              {...controlProps}
              aria-label={t('common.decrease')}
              className={clsx(controlProps.className, inputNumberClasses('decrement'))}
            >
              <Icon icon={ChevronDown} size={controlIconSize[size]} />
            </NumberField.Decrement>
          </div>
        )}
      </NumberField.Root>
    );
  },
);

InputNumber.displayName = 'InputNumber';

export default Object.assign(InputNumber, { formBinding: { emptyValue: null } as const });
