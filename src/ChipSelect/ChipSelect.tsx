'use client';

import clsx from 'clsx';
import { Check } from 'lucide-react';
import { memo, useId } from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import chipSelectMessages from '@/i18n/resources/en/chipSelect';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { chipSelectClasses } from './stable';
import { styles } from './style';
import type { ChipSelectOption, ChipSelectProps } from './type';

const toOption = (option: string | ChipSelectOption): ChipSelectOption =>
  typeof option === 'string' ? { value: option } : option;

// Adapted from the CopilotKit playground (MIT), `renderers/inputs.tsx` ChipSelect.
const ChipSelect = memo<ChipSelectProps>((rawProps) => {
  const [props, skin] = useSkin('chipSelect', rawProps);
  const {
    className,
    classNames,
    defaultValue,
    disabled,
    label,
    onChange,
    options,
    ref,
    showCount = true,
    style,
    styles: customStyles,
    texts,
    value,
  } = props;
  const id = useId();
  const { t } = useTranslation(chipSelectMessages);
  const [picked, setPicked] = useControlledState<string[]>([], {
    defaultValue,
    onChange,
    value,
  });
  const selected = Array.isArray(picked) ? picked : [];
  const count =
    showCount && selected.length > 0
      ? (texts?.selected ?? t('chipSelect.selected')).replace('{count}', String(selected.length))
      : null;

  const toggle = (optionValue: string) => {
    const next = selected.includes(optionValue)
      ? selected.filter((item) => item !== optionValue)
      : // Keep the options' order, like the official toggle group.
        options
          .map(toOption)
          .map((o) => o.value)
          .filter((v) => v === optionValue || selected.includes(v));
    setPicked(next);
  };

  return (
    <div
      ref={ref}
      {...styleProps(
        [styles.root, skin.root],
        clsx(chipSelectClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      {(label != null || count) && (
        <div {...styleProps([styles.head, skin.head])}>
          {label == null ? (
            <span />
          ) : (
            <label
              htmlFor={id}
              {...styleProps(
                [styles.label, skin.label],
                clsx(chipSelectClasses('label'), classNames?.label),
                customStyles?.label,
              )}
            >
              {label}
            </label>
          )}
          {count && (
            <span>
              <span {...styleProps([styles.count, skin.count], chipSelectClasses('count'))}>
                {count}
              </span>
            </span>
          )}
        </div>
      )}
      <div
        aria-label={typeof label === 'string' ? label : undefined}
        id={id}
        role="group"
        {...styleProps(
          [styles.chips, skin.chips],
          clsx(chipSelectClasses('chips'), classNames?.chips),
          customStyles?.chips,
        )}
      >
        {options.map(toOption).map((option) => {
          const on = selected.includes(option.value);
          return (
            <button
              aria-pressed={on}
              disabled={disabled || option.disabled}
              key={option.value}
              type="button"
              {...toDataAttributes({ checked: on })}
              {...styleProps(
                [styles.chip, on && styles.chipOn, skin.chip],
                clsx(chipSelectClasses('chip'), classNames?.chip),
                customStyles?.chip,
              )}
              onClick={() => toggle(option.value)}
            >
              {on && (
                <Check
                  aria-hidden
                  className={chipSelectClasses('check')}
                  size={12}
                  strokeWidth={2.75}
                />
              )}
              {option.label ?? option.value}
            </button>
          );
        })}
      </div>
    </div>
  );
});

ChipSelect.displayName = 'ChipSelect';

export default ChipSelect;
