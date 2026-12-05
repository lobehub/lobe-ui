'use client';

import clsx from 'clsx';
import { type Key, memo, type MouseEvent, type NamedExoticComponent, useState } from 'react';

import { styles as glideStyles } from '@/GlideHighlight/style';
import { useGlideHighlight } from '@/GlideHighlight/useGlideHighlight';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';
import { composeEventHandlers } from '@/utils/composeEventHandlers';
import { useMergeRefs } from '@/utils/mergeRefs';

import ListRow, { type ListRowXstyle } from './ListRow';
import { listClasses } from './stable';
import { markerStyles, styles } from './style';
import type { ListItemType, ListProps } from './type';
import { isListDivider, normalizeListItem } from './utils';

const variantStyles = {
  borderless: undefined,
  filled: styles.filled,
  outlined: styles.outlined,
};

export const ListImpl = memo<ListProps & { itemXstyle?: ListRowXstyle }>((rawProps) => {
  const { itemXstyle, ...listProps } = rawProps;
  const [props, skin] = useSkin('list', listProps);
  const {
    activeKey,
    className,
    classNames,
    compact = false,
    connector = 'none',
    defaultActiveKey,
    direction = 'vertical',
    extraPlacement = 'end',
    extraRender,
    glide = false,
    interactive = true,
    items,
    marker = 'none',
    maxMarkerSize,
    onActiveChange,
    onBlurCapture,
    onClick,
    onFocusCapture,
    onMouseLeave,
    onMouseOver,
    ref,
    selectable = false,
    start,
    style,
    styles: customStyles,
    variant = 'borderless',
    ...rest
  } = props;

  const [innerKey, setInnerKey] = useState<Key | undefined>(defaultActiveKey);
  const currentKey = activeKey === undefined ? innerKey : activeKey;
  const horizontal = direction === 'horizontal';
  const native = (marker === 'bullet' || marker === 'number') && !horizontal;
  const Root = marker === 'number' ? 'ol' : 'ul';

  const glideState = useGlideHighlight<HTMLUListElement>({
    disabled: !glide,
    rowSelector: `.${listClasses('item')}`,
  });
  const mergedRef = useMergeRefs([glideState.containerRef, ref]);
  // Without `glide` the caller's handlers pass through untouched.
  const { containerProps } = glideState;
  const glideHandlers = glide
    ? {
        onBlurCapture: composeEventHandlers(onBlurCapture, containerProps.onBlurCapture),
        onFocusCapture: composeEventHandlers(onFocusCapture, containerProps.onFocusCapture),
        onMouseLeave: composeEventHandlers(onMouseLeave, containerProps.onMouseLeave),
        onMouseOver: composeEventHandlers(onMouseOver, containerProps.onMouseOver),
      }
    : { onBlurCapture, onFocusCapture, onMouseLeave, onMouseOver };

  const isInteractive = (item: ListItemType) => {
    if (interactive !== 'auto') return interactive;
    return !item.disabled && (selectable || !!onClick || !!item.onClick || !!item.href);
  };

  const handleSelect = (item: ListItemType, domEvent: MouseEvent<HTMLElement>) => {
    const info = { domEvent, item, key: item.key };
    item.onClick?.(info);
    onClick?.(info);

    if (!selectable || item.key === currentKey) return;
    if (activeKey === undefined) setInnerKey(item.key);
    onActiveChange?.(item.key);
  };

  return (
    <Root
      ref={mergedRef as never}
      // Safari drops the list role when list-style is none.
      role={native ? undefined : 'list'}
      start={Root === 'ol' ? start : undefined}
      {...toDataAttributes({
        compact,
        connector,
        direction,
        glide,
        marker,
        selectable,
        variant,
      })}
      {...rest}
      {...glideHandlers}
      {...styleProps(
        [
          styles.root,
          variantStyles[variant],
          native && [styles.native, markerStyles[marker as 'bullet' | 'number']],
          horizontal && styles.horizontal,
          glide && styles.glideRoot,
          skin.root,
        ],
        clsx(listClasses(), className),
        style,
      )}
    >
      {glide && (
        <li
          aria-hidden
          role="presentation"
          {...styleProps(
            [
              glideStyles.highlight,
              glideState.gliding && glideStyles.gliding,
              glideState.visible && glideStyles.visible,
            ],
            listClasses('glide'),
            glideState.highlightStyle,
          )}
        />
      )}
      {items.map((raw, index) => {
        const item = normalizeListItem(raw, index);
        if (isListDivider(item)) {
          return (
            <li
              key={item.key ?? `divider-${index}`}
              role="separator"
              {...styleProps([styles.divider, skin.divider], listClasses('divider'))}
            />
          );
        }
        return (
          <ListRow
            active={currentKey !== undefined && currentKey !== null && item.key === currentKey}
            classNames={classNames}
            compact={compact}
            connector={connector === 'solid'}
            extraPlacement={extraPlacement}
            extraRender={extraRender}
            glide={glide}
            interactive={isInteractive(item)}
            item={item}
            key={item.key}
            markerSize={item.markerSize ?? maxMarkerSize}
            nativeMarker={native}
            skin={skin}
            styles={customStyles}
            xstyle={itemXstyle}
            onSelect={handleSelect}
          />
        );
      })}
    </Root>
  );
});

ListImpl.displayName = 'List';

const List = ListImpl as NamedExoticComponent<ListProps>;

export default List;
