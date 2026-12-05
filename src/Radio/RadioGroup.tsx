'use client';

import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import clsx from 'clsx';
import { memo, useId, useMemo } from 'react';

import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { RadioItemContext } from './context';
import Radio from './Radio';
import { radioGroupClasses } from './stable';
import { optionVariantStyles, styles } from './style';
import type { RadioGroupOption, RadioGroupProps } from './type';

const RadioGroup = memo<RadioGroupProps>((rawProps) => {
  const [props, skin] = useSkin('radioGroup', rawProps);
  const {
    className,
    options,
    onChange,
    gap,
    horizontal = true,
    label,
    optionVariant = 'list',
    size,
    textProps,
    style,
    ...rest
  } = props;
  const labelId = useId();
  const items = useMemo<RadioGroupOption[]>(
    () =>
      options.map((option) =>
        typeof option === 'string' ? { label: option, value: option } : option,
      ),
    [options],
  );
  const itemContext = useMemo(
    () => ({ itemStyle: [optionVariantStyles[optionVariant], skin.item], optionVariant }),
    [optionVariant, skin.item],
  );
  const hasLabel = label != null;

  const group = (
    <BaseRadioGroup
      aria-labelledby={hasLabel ? labelId : undefined}
      {...(hasLabel ? undefined : toDataAttributes({ horizontal }))}
      {...styleProps(
        [
          styles.group,
          optionVariant !== 'list' && styles.groupCompact,
          !horizontal && styles.groupVertical,
          !hasLabel && skin.root,
          skin.group,
        ],
        hasLabel ? radioGroupClasses('options') : clsx(radioGroupClasses(), className),
        { ...(gap !== undefined && { gap }), ...(hasLabel ? undefined : style) },
      )}
      onValueChange={onChange}
      {...rest}
    >
      <RadioItemContext value={itemContext}>
        {items.map((item) => (
          <Radio
            className={radioGroupClasses('item')}
            disabled={item.disabled}
            key={item.value}
            size={size}
            textProps={textProps}
            value={item.value}
          >
            {item.description == null ? (
              item.label
            ) : (
              <span {...styleProps(styles.text)}>
                <span>{item.label}</span>
                <span
                  {...styleProps(
                    [styles.description, skin.description],
                    radioGroupClasses('description'),
                  )}
                >
                  {item.description}
                </span>
              </span>
            )}
          </Radio>
        ))}
      </RadioItemContext>
    </BaseRadioGroup>
  );

  if (!hasLabel) return group;

  return (
    <div
      {...toDataAttributes({ horizontal })}
      {...styleProps([styles.field, skin.root], clsx(radioGroupClasses(), className), style)}
    >
      <div
        id={labelId}
        {...styleProps([styles.groupLabel, skin.label], radioGroupClasses('label'))}
      >
        {label}
      </div>
      {group}
    </div>
  );
});

RadioGroup.displayName = 'RadioGroup';

export default RadioGroup;
