'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import clsx from 'clsx';
import { CheckIcon, Minus } from 'lucide-react';
import { type CSSProperties, memo } from 'react';

import { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import Text from '@/Text';
import { toDataAttributes } from '@/utils/bem';

import { checkboxClasses } from './stable';
import { styles } from './style';
import type { CheckboxProps } from './type';

const Checkbox = memo<CheckboxProps>((rawProps) => {
  const [props, skin] = useSkin('checkbox', rawProps);
  const {
    size: sizeProp,
    shape = 'square',
    backgroundColor,
    children,
    className,
    classNames,
    styles: customStyles,
    style,
    textProps,
    onChange,
    disabled,
    indeterminate,
    ...rest
  } = props;

  const size = sizeProp ?? 16;
  const customSize = sizeProp !== undefined;
  const boxStyle: CSSProperties = {
    ...(customSize && { height: size, width: size }),
    ...(customSize &&
      shape === 'square' && { borderRadius: `max(4px, ${Math.round(size / 4)}px)` }),
    ...(backgroundColor ? { '--lobe-checkbox-bg': backgroundColor } : {}),
    ...(children ? {} : style),
    ...customStyles?.checkbox,
  };

  const iconProps = styleProps([
    shape === 'square' ? styles.iconSquare : styles.iconCircle,
    skin.icon,
  ]);

  const box = (
    <BaseCheckbox.Root
      disabled={disabled}
      indeterminate={indeterminate}
      onCheckedChange={onChange}
      {...(children ? undefined : toDataAttributes({ shape }))}
      {...rest}
      {...styleProps(
        [
          styles.root,
          focusRing.info,
          !customSize && styles.defaultSize,
          shape === 'square' ? !customSize && styles.defaultSquare : styles.circle,
          skin.checkbox,
        ],
        clsx(
          !children && checkboxClasses(),
          checkboxClasses('checkbox'),
          children ? classNames?.checkbox : className,
          classNames?.checkbox,
        ),
        boxStyle,
      )}
    >
      <BaseCheckbox.Indicator
        {...styleProps([styles.indicator, skin.indicator], checkboxClasses('indicator'))}
      >
        {indeterminate ? (
          <Minus size={size} strokeWidth={3} {...iconProps} />
        ) : (
          <CheckIcon size={size} strokeWidth={3} {...iconProps} />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );

  if (!children) return box;

  return (
    <label
      {...toDataAttributes({ shape })}
      {...styleProps(
        [styles.label, skin.wrapper],
        clsx(checkboxClasses(), className, classNames?.wrapper),
        {
          ...(customSize && { gap: Math.floor(size / 2) }),
          ...style,
          ...customStyles?.wrapper,
        },
      )}
    >
      <span
        {...styleProps([styles.control, skin.control], checkboxClasses('control'), {
          fontSize: customStyles?.text?.fontSize ?? textProps?.fontSize,
          lineHeight: customStyles?.text?.lineHeight ?? textProps?.lineHeight,
        })}
      >
        {box}
      </span>
      <Text
        as={'span'}
        className={clsx(checkboxClasses('text'), classNames?.text)}
        style={customStyles?.text}
        {...textProps}
        type={disabled ? 'secondary' : textProps?.type}
      >
        {children}
      </Text>
    </label>
  );
});

Checkbox.displayName = 'Checkbox';

export default Object.assign(Checkbox, { formBinding: { valueProp: 'checked' } as const });
