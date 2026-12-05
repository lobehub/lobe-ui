'use client';

import clsx from 'clsx';
import { type KeyboardEvent, memo, useId, useRef } from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { buttonGroupClasses } from './stable';
import { styles } from './style';
import type { ButtonGroupOption, ButtonGroupProps } from './type';

const toOption = (option: string | ButtonGroupOption): ButtonGroupOption =>
  typeof option === 'string' ? { value: option } : option;

// Adapted from the CopilotKit playground (MIT), `renderers/inputs.tsx` ButtonGroup.
const ButtonGroup = memo<ButtonGroupProps>((rawProps) => {
  const [props, skin] = useSkin('buttonGroup', rawProps);
  const {
    className,
    classNames,
    defaultValue,
    disabled,
    label,
    onChange,
    options,
    ref,
    style,
    styles: customStyles,
    value,
  } = props;
  const id = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useControlledState<string | undefined>(undefined, {
    defaultValue,
    onChange: (next) => next !== undefined && onChange?.(next),
    value,
  });
  const items = options.map(toOption);
  const enabled = items.filter((item) => !disabled && !item.disabled);
  const focusValue =
    current !== undefined && enabled.some((i) => i.value === current) ? current : enabled[0]?.value;

  const pick = (next: string) => {
    if (next !== current) setCurrent(next);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1 }[event.key];
    if (!step || enabled.length === 0) return;
    event.preventDefault();
    const index = enabled.findIndex((item) => item.value === focusValue);
    const next = enabled[(index + step + enabled.length) % enabled.length];
    pick(next.value);
    const buttons = groupRef.current?.querySelectorAll<HTMLButtonElement>('button[data-value]');
    [...(buttons ?? [])].find((button) => button.dataset.value === next.value)?.focus();
  };

  return (
    <div
      ref={ref}
      {...styleProps(skin.root, clsx(buttonGroupClasses(), className, classNames?.root), {
        ...style,
        ...customStyles?.root,
      })}
    >
      <div {...styleProps([styles.field, skin.field])}>
        {label != null && (
          <div {...styleProps(styles.head)}>
            <label
              htmlFor={id}
              {...styleProps(
                [styles.label, skin.label],
                clsx(buttonGroupClasses('label'), classNames?.label),
                customStyles?.label,
              )}
            >
              {label}
            </label>
          </div>
        )}
        <div
          aria-label={typeof label === 'string' ? label : undefined}
          id={id}
          ref={groupRef}
          role="radiogroup"
          {...styleProps(
            [styles.group, skin.group],
            clsx(buttonGroupClasses('group'), classNames?.group),
            customStyles?.group,
          )}
          onKeyDown={onKeyDown}
        >
          {items.map((item) => {
            const on = item.value === current;
            return (
              <button
                aria-checked={on}
                data-value={item.value}
                disabled={disabled || item.disabled}
                key={item.value}
                role="radio"
                tabIndex={item.value === focusValue ? 0 : -1}
                type="button"
                {...toDataAttributes({ checked: on })}
                {...styleProps(
                  [styles.item, on && styles.itemOn, skin.item],
                  clsx(buttonGroupClasses('item'), classNames?.item),
                  customStyles?.item,
                )}
                onClick={() => pick(item.value)}
              >
                {item.label ?? item.value}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

ButtonGroup.displayName = 'ButtonGroup';

export default ButtonGroup;
