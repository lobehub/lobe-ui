'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { Plus } from 'lucide-react';
import { type KeyboardEvent, memo, type ReactNode, useMemo } from 'react';

import Button, { type ButtonProps } from '@/Button';
import FluentEmoji from '@/FluentEmoji';
import Icon from '@/Icon';
import { useSkin } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';
import Text from '@/Text';
import { toDataAttributes } from '@/utils/bem';

import { emptyClasses } from './stable';
import { styles } from './style';
import type { EmptyActionConfig, EmptyProps } from './type';

const isActionConfig = (value: unknown): value is EmptyActionConfig =>
  !!value &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  'label' in value &&
  !('$$typeof' in value);

const renderDefaultAction = ({ disabled, label, onClick }: EmptyActionConfig) => (
  <Button disabled={disabled} variant="primary" onClick={onClick as ButtonProps['onClick']}>
    {label}
  </Button>
);

const Empty = memo<EmptyProps>((rawProps) => {
  const [props, skin] = useSkin('empty', rawProps);
  const {
    title,
    description,
    icon,
    iconColor,
    iconSize: iconSizeProp,
    emoji,
    image,
    imageSize = 48,
    action,
    actionProps,
    actionRender = renderDefaultAction,
    titleProps,
    descriptionProps,
    align,
    imageProps,
    children,
    type = 'default',
    variant = 'default',
    className,
    onClick,
    ref,
    style,
    ...rest
  } = props;
  const actionNode: ReactNode = isActionConfig(action) ? actionRender(action) : action;
  const isPage = type === 'page';
  const alignValue = align || (isPage ? 'flex-start' : 'center');
  const isCenter = alignValue === 'center';

  const isClickable = !isPage && variant === 'dashed' && !!onClick;
  const resolvedIcon = icon ?? (isClickable ? Plus : undefined);

  const iconSize = iconSizeProp ?? (isPage ? 36 : variant === 'dashed' ? 20 : 32);

  const cover = useMemo(() => {
    if (image) return image;
    if (emoji) return <FluentEmoji emoji={emoji} size={imageSize} type={'anim'} />;
    if (!resolvedIcon) return null;

    return (
      <Icon
        color={iconColor}
        icon={resolvedIcon}
        size={{ size: iconSize, strokeWidth: isPage ? 1.25 : 2 }}
      />
    );
  }, [image, emoji, imageSize, resolvedIcon, isPage, iconColor, iconSize]);

  const root = styleProps(
    [
      isPage ? styles.rootPage : styles.root,
      !isPage && variant === 'dashed' && styles.dashed,
      isClickable && styles.dashedClickable,
      !isPage && variant === 'dashed' ? styles.colorDashed : styles.colorDefault,
      skin.root,
    ],
    clsx(emptyClasses(), className),
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!isClickable) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    (onClick as (event: unknown) => void)?.(event);
  };

  const dataAttributes = toDataAttributes({ type, variant });

  const coverNode = cover && (
    <div
      {...imageProps}
      {...styleProps(
        skin.cover,
        clsx(emptyClasses('cover'), imageProps?.className),
        imageProps?.style,
      )}
    >
      {cover}
    </div>
  );

  const titleNode = title && (
    <Text
      align={isCenter ? 'center' : undefined}
      color={cssVar.colorText}
      fontSize={isPage ? 18 : 14}
      weight={isPage ? 600 : 500}
      {...titleProps}
      className={clsx(
        stylex.props(
          styles.title,
          isPage ? styles.titlePage : variant === 'dashed' && styles.titleDashed,
          skin.title,
        ).className,
        emptyClasses('title'),
        titleProps?.className,
      )}
    >
      {title}
    </Text>
  );

  const descriptionNode = description && (
    <Text
      align={isCenter ? 'center' : undefined}
      color={cssVar.colorTextTertiary}
      fontSize={13}
      {...descriptionProps}
      className={clsx(
        stylex.props(styles.description, isPage && styles.descriptionPage, skin.description)
          .className,
        emptyClasses('description'),
        descriptionProps?.className,
      )}
    >
      {description}
    </Text>
  );

  if (isPage) {
    return (
      <div
        {...dataAttributes}
        className={root.className}
        ref={ref}
        style={{ alignItems: alignValue, ...root.style, ...style }}
        onClick={onClick}
        {...rest}
      >
        {coverNode}
        <div>
          {titleNode}
          {descriptionNode}
          {children}
          {actionNode && (
            <div
              {...actionProps}
              {...styleProps(
                [styles.extraPage, skin.action],
                clsx(emptyClasses('action'), actionProps?.className),
              )}
            >
              {actionNode}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      {...dataAttributes}
      className={root.className}
      ref={ref}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      style={{
        alignItems: alignValue,
        textAlign: isCenter ? 'center' : undefined,
        ...root.style,
        ...style,
      }}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {coverNode}
      {titleNode}
      {descriptionNode}
      {children}
      {actionNode && (
        <div
          {...actionProps}
          {...styleProps(
            [styles.action, skin.action],
            clsx(emptyClasses('action'), actionProps?.className),
          )}
        >
          {actionNode}
        </div>
      )}
    </div>
  );
});

Empty.displayName = 'Empty';

export default Empty;
