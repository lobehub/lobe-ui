'use client';

import './style.css';

import clsx from 'clsx';
import { memo, type MouseEvent, type ReactNode } from 'react';

import A from '@/A';
import Icon from '@/Icon';
import type { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { listItemMarker } from './marker.stylex';
import { listClasses } from './stable';
import { styles } from './style';
import type { ListItemType, ListProps } from './type';

type ListSkin = ReturnType<typeof useSkin<'list'>>[1];

export type ListRowXstyle = (
  item: ListItemType,
  active: boolean,
) => Parameters<typeof styleProps>[0];

interface ListRowProps {
  active: boolean;
  classNames?: ListProps['classNames'];
  compact: boolean;
  connector?: boolean;
  extraPlacement?: ListProps['extraPlacement'];
  extraRender?: ListProps['extraRender'];
  glide?: boolean;
  interactive?: boolean;
  item: ListItemType;
  markerSize?: number;
  nativeMarker?: boolean;
  onSelect: (item: ListItemType, event: MouseEvent<HTMLElement>) => void;
  skin?: ListSkin;
  styles?: ListProps['styles'];
  xstyle?: ListRowXstyle;
}

const ListRow = memo<ListRowProps>(
  ({
    active,
    classNames,
    compact,
    connector,
    extraPlacement = 'end',
    extraRender,
    glide,
    interactive = true,
    item,
    markerSize,
    nativeMarker,
    onSelect,
    skin = {},
    styles: customStyles,
    xstyle,
  }) => {
    const {
      actions,
      avatar,
      children,
      danger,
      description,
      disabled,
      href,
      icon,
      label,
      marker,
      showAction,
    } = item;
    const extra: ReactNode = extraRender
      ? extraRender({ interactive, item })
      : (item.extra ?? item.value);
    const leading = avatar ?? (icon ? <Icon icon={icon} size={16} /> : marker);
    const onLabelLine = extraPlacement === 'label';

    const handleClick = (event: MouseEvent<HTMLElement>) => {
      if (disabled) {
        event.preventDefault();
        return;
      }
      onSelect(item, event);
    };

    const rowClassName = styleProps(
      [
        interactive && focusRing.info,
        styles.row,
        compact && styles.compactRow,
        glide && styles.rowGlide,
        active && styles.active,
        danger && styles.danger,
        disabled && styles.disabled,
        !interactive && styles.staticRow,
        connector && styles.connector,
        xstyle?.(item, active),
        skin.item,
      ],
      clsx(listClasses('item'), classNames?.item, item.className),
    ).className;
    const rowStyle = { ...customStyles?.item, ...item.style };
    const rowData = toDataAttributes({ active, danger, disabled });

    const labelNode = (
      <span
        {...styleProps(
          [styles.label, onLabelLine && styles.headLabel, skin.label],
          clsx('lobe-list-label', listClasses('label'), classNames?.label),
          customStyles?.label,
        )}
      >
        {label}
      </span>
    );
    const extraNode = extra != null && (
      <span
        {...styleProps(
          [styles.extra, skin.extra],
          clsx(listClasses('extra'), classNames?.extra),
          customStyles?.extra,
        )}
      >
        {extra}
      </span>
    );

    const content = (
      <>
        {leading != null && (
          <span
            aria-hidden
            {...styleProps(
              [styles.marker, skin.marker],
              clsx(listClasses('marker'), classNames?.marker),
              {
                ...(markerSize === undefined
                  ? undefined
                  : { maxWidth: markerSize, minWidth: markerSize }),
                ...customStyles?.marker,
              },
            )}
          >
            {leading}
          </span>
        )}
        <span {...styleProps([styles.body, skin.body], listClasses('body'))}>
          {onLabelLine ? (
            <span {...styleProps([styles.head, skin.head], listClasses('head'))}>
              {labelNode}
              {extraNode}
            </span>
          ) : (
            labelNode
          )}
          {description != null && (
            <span
              {...styleProps(
                [styles.description, skin.description],
                clsx(listClasses('description'), classNames?.description),
                customStyles?.description,
              )}
            >
              {description}
            </span>
          )}
          {children != null && (
            <span
              {...styleProps(
                [styles.children, skin.children],
                clsx(listClasses('children'), classNames?.children),
                customStyles?.children,
              )}
            >
              {children}
            </span>
          )}
        </span>
        {!onLabelLine && extraNode}
      </>
    );

    return (
      <li
        {...styleProps(
          [
            styles.item,
            listItemMarker,
            nativeMarker && marker != null && styles.hideMarker,
            skin.row,
          ],
          clsx(listClasses('row'), classNames?.row),
          customStyles?.row,
        )}
      >
        {!interactive ? (
          <span
            aria-disabled={disabled || undefined}
            className={rowClassName}
            {...rowData}
            style={rowStyle}
          >
            {content}
          </span>
        ) : href && !disabled ? (
          <A
            aria-current={active ? 'page' : undefined}
            className={rowClassName}
            {...rowData}
            href={href}
            style={rowStyle}
            onClick={handleClick}
          >
            {content}
          </A>
        ) : (
          <button
            aria-current={active ? 'true' : undefined}
            aria-disabled={disabled || undefined}
            className={rowClassName}
            {...rowData}
            style={rowStyle}
            type="button"
            onClick={handleClick}
          >
            {content}
          </button>
        )}
        {actions != null && (
          <span
            {...styleProps(
              [styles.actions, showAction && styles.showAction, skin.actions],
              clsx(listClasses('actions'), classNames?.actions),
              customStyles?.actions,
            )}
          >
            {actions}
          </span>
        )}
      </li>
    );
  },
);

ListRow.displayName = 'ListRow';

export default ListRow;
