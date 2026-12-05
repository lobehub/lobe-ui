'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';
import { memo, useId } from 'react';

import Icon from '@/Icon';
import { useSkin } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { SwitchIcon, SwitchRoot, SwitchThumb } from './atoms';
import { switchClasses } from './stable';
import { styles } from './style';
import type { SwitchProps } from './type';

const Switch = memo<SwitchProps>((rawProps) => {
  const [props, skin] = useSkin('switch', rawProps);
  const {
    autoFocus,
    checked,
    checkedChildren,
    className,
    classNames,
    defaultChecked,
    defaultValue,
    description,
    disabled,
    id,
    label,
    loading,
    name,
    onChange,
    onClick,
    ref,
    rootClassName,
    size = 'default',
    stretchOnPress,
    style,
    styles: customStyles,
    tabIndex,
    title,
    unCheckedChildren,
    value,
    ...rest
  } = props;
  const autoId = useId();
  const isDisabled = disabled || loading;
  const resolvedChecked = value ?? checked;
  const resolvedDefaultChecked = defaultValue ?? defaultChecked;
  const hasField = label != null || description != null;
  const switchId = id ?? (hasField ? autoId : undefined);

  // With inner text the switch grows to fit it (antd): an invisible sizer reserves the width
  // of the longer label and the thumb travels the measured track.
  const hasText = !!(checkedChildren || unCheckedChildren);

  const control = (
    <SwitchRoot
      {...toDataAttributes({ loading })}
      {...rest}
      autoFocus={autoFocus}
      checked={resolvedChecked}
      className={clsx(hasText && 'lobe-switch-text', className, rootClassName, classNames?.root)}
      defaultChecked={resolvedDefaultChecked}
      disabled={isDisabled}
      id={switchId}
      name={name}
      ref={ref}
      size={size}
      style={{ ...style, ...customStyles?.root }}
      tabIndex={tabIndex}
      title={title}
      xstyle={[hasText && (size === 'small' ? styles.rootTextSmall : styles.rootText), skin.root]}
      onCheckedChange={onChange}
      onClick={onClick}
    >
      {checkedChildren && (
        <SwitchIcon
          className={classNames?.content}
          position="left"
          size={size}
          style={customStyles?.content}
        >
          {checkedChildren}
        </SwitchIcon>
      )}
      {unCheckedChildren && (
        <SwitchIcon
          className={classNames?.content}
          position="right"
          size={size}
          style={customStyles?.content}
        >
          {unCheckedChildren}
        </SwitchIcon>
      )}
      {hasText && (
        <span
          aria-hidden
          {...stylex.props(styles.textSizer, size === 'small' && styles.textSizerSmall)}
        >
          <span>{checkedChildren}</span>
          <span>{unCheckedChildren}</span>
        </span>
      )}
      <SwitchThumb
        className={classNames?.thumb}
        size={size}
        stretchOnPress={stretchOnPress}
        style={customStyles?.thumb}
        xstyle={skin.thumb}
      >
        {loading && (
          <Icon
            {...stylex.props(styles.loading)}
            icon={Loader2}
            size={size === 'small' ? 8 : 12}
            style={{ color: cssVar.colorPrimary }}
          />
        )}
      </SwitchThumb>
    </SwitchRoot>
  );

  if (!hasField) return control;

  return (
    <div
      {...styleProps(
        [styles.field, skin.field],
        clsx(switchClasses('field'), classNames?.field),
        customStyles?.field,
      )}
    >
      <div {...styleProps(styles.fieldText)}>
        {label != null && (
          <label
            htmlFor={switchId}
            {...styleProps(
              [styles.label, skin.label],
              clsx(switchClasses('label'), classNames?.label),
              customStyles?.label,
            )}
          >
            {label}
          </label>
        )}
        {description != null && (
          <p
            {...styleProps(
              [styles.description, skin.description],
              clsx(switchClasses('description'), classNames?.description),
              customStyles?.description,
            )}
          >
            {description}
          </p>
        )}
      </div>
      {control}
    </div>
  );
});

Switch.displayName = 'Switch';

export default Switch;
