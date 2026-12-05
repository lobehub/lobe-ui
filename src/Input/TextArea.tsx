'use client';

import { Field } from '@base-ui/react/field';
import clsx from 'clsx';
import { type CSSProperties, memo, useId, useMemo, useRef, useState } from 'react';

import FieldFrame from '@/internal/FieldFrame';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { useThemeMode } from '@/styles/theme/scope';
import { toDataAttributes } from '@/utils/bem';
import { useMergeRefs } from '@/utils/mergeRefs';

import ClearButton from './ClearButton';
import { clearNativeValue } from './clearNativeValue';
import { isPressEnter } from './pressEnter';
import { textAreaClasses } from './stable';
import { inputRootStyles, styles } from './style';
import type { TextAreaProps } from './type';

const textLength = (value: unknown) =>
  value === undefined || value === null ? 0 : Array.from(String(value)).length;

const TextArea = memo<TextAreaProps>((rawProps) => {
  const [props, skin] = useSkin('textArea', rawProps);
  const {
    ref,
    className,
    classNames,
    styles: customStyles,
    style,
    variant,
    shadow,
    autoSize,
    resize = false,
    disabled,
    readOnly,
    allowClear,
    onClear,
    onPressEnter,
    onKeyDown,
    onChange,
    showCount,
    maxLength,
    value,
    defaultValue,
    label,
    ...rest
  } = props;
  const { isDarkMode } = useThemeMode();
  const mergedVariant = variant || (isDarkMode ? 'filled' : 'outlined');
  const autoId = useId();
  const controlId = rest.id ?? (label == null ? undefined : autoId);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mergedRef = useMergeRefs([ref, textareaRef]);
  const [innerLength, setInnerLength] = useState(() => textLength(value ?? defaultValue));
  const length = value === undefined ? innerLength : textLength(value);
  const showClear = allowClear && length > 0 && !disabled && !readOnly;
  const over = maxLength !== undefined && length > maxLength;

  const cssVariables = useMemo<CSSProperties>(() => {
    if (typeof autoSize !== 'object') return {};
    return {
      '--textarea-max-height': autoSize.maxRows ? `calc(1.5em * ${autoSize.maxRows})` : undefined,
      '--textarea-min-rows': autoSize.minRows,
    } as CSSProperties;
  }, [autoSize]);

  const control = (
    <div
      data-disabled={disabled ? '' : undefined}
      data-variant={mergedVariant}
      {...toDataAttributes({ shadow })}
      {...styleProps(
        [
          ...inputRootStyles({ shadow, variant: mergedVariant }),
          styles.textarea,
          showCount && styles.textareaWithCount,
          skin.root,
        ],
        clsx(textAreaClasses(), className),
        { ...cssVariables, ...style },
      )}
    >
      <Field.Control
        disabled={disabled}
        {...styleProps(
          [
            styles.input,
            styles.textareaControl,
            autoSize && styles.textareaAutoSize,
            resize && styles.textareaResize,
            skin.input,
          ],
          clsx(textAreaClasses('input'), classNames?.input),
          customStyles?.input,
        )}
        render={
          <textarea
            defaultValue={defaultValue}
            id={controlId}
            maxLength={maxLength}
            readOnly={readOnly}
            ref={mergedRef}
            value={value}
            onChange={(event) => {
              setInnerLength(textLength(event.currentTarget.value));
              onChange?.(event);
            }}
            onKeyDown={(event) => {
              if (isPressEnter(event)) onPressEnter?.(event);
              onKeyDown?.(event);
            }}
            {...rest}
          />
        }
      />
      {showClear && (
        <ClearButton
          className={textAreaClasses('clear')}
          xstyle={styles.textareaClear}
          onClear={() => {
            clearNativeValue(textareaRef.current);
            onClear?.();
          }}
        />
      )}
      {showCount && (
        <span
          data-over={over ? '' : undefined}
          {...styleProps(styles.count, textAreaClasses('count'))}
        >
          {maxLength === undefined ? length : `${length} / ${maxLength}`}
        </span>
      )}
    </div>
  );

  if (label == null) return control;
  return (
    <FieldFrame
      className={clsx(textAreaClasses('field'), classNames?.field)}
      htmlFor={controlId}
      label={label}
      labelClassName={clsx(textAreaClasses('label'), classNames?.label)}
      labelSkin={skin.label}
      skin={skin.field}
    >
      {control}
    </FieldFrame>
  );
});

TextArea.displayName = 'TextArea';

export default Object.assign(TextArea, { formBinding: { emptyValue: '' } as const });
