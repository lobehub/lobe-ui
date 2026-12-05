'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import clsx from 'clsx';
import { cloneElement, type FC, isValidElement, use, useCallback, useMemo } from 'react';

import { useNativeButton } from '@/hooks/useNativeButton';
import { getElementRef } from '@/utils/getElementRef';
import { mergeRefs } from '@/utils/mergeRefs';

import { TooltipGroupHandleContext } from './groupContext';
import { tooltipClasses } from './stable';
import { type TooltipProps } from './type';
import { useMergedTooltipProps } from './useMergedTooltipProps';

const DEFAULT_OPEN_DELAY = 400;
const DEFAULT_CLOSE_DELAY = 100;

export const TooltipInGroup: FC<TooltipProps> = ({
  children,
  ref: refProp,
  arrow,
  className,
  classNames,
  closeDelay,
  defaultOpen,
  disabled: disabledProp,
  getPopupContainer,
  hotkey,
  hotkeyProps,
  mouseEnterDelay,
  mouseLeaveDelay,
  onOpenChange,
  open,
  openDelay,
  placement,
  popupContainer,
  popupProps,
  portalProps,
  positionerProps,
  standalone: _standalone,
  inheritFontSize: _inheritFontSize,
  styles,
  title,
  triggerProps: triggerPropsProp,
  zIndex,
  ...restProps
}) => {
  const tooltipProps = useMemo(
    () => ({
      arrow,
      className,
      classNames,
      closeDelay,
      defaultOpen,
      disabled: disabledProp,
      getPopupContainer,
      hotkey,
      hotkeyProps,
      mouseEnterDelay,
      mouseLeaveDelay,
      onOpenChange,
      open,
      openDelay,
      placement,
      popupContainer,
      popupProps,
      portalProps,
      positionerProps,
      styles,
      title,
      triggerProps: triggerPropsProp,
      zIndex,
    }),
    [
      arrow,
      className,
      classNames,
      closeDelay,
      defaultOpen,
      disabledProp,
      getPopupContainer,
      hotkey,
      hotkeyProps,
      mouseEnterDelay,
      mouseLeaveDelay,
      onOpenChange,
      open,
      openDelay,
      placement,
      popupContainer,
      popupProps,
      portalProps,
      positionerProps,
      styles,
      title,
      triggerPropsProp,
      zIndex,
    ],
  );

  const group = use(TooltipGroupHandleContext);
  const item = useMergedTooltipProps(tooltipProps);

  const resolvedOpenDelay = useMemo(() => {
    if (item.openDelay !== undefined) return item.openDelay;
    if (item.mouseEnterDelay !== undefined) return item.mouseEnterDelay * 1000;
    return DEFAULT_OPEN_DELAY;
  }, [item.mouseEnterDelay, item.openDelay]);

  const resolvedCloseDelay = useMemo(() => {
    if (item.closeDelay !== undefined) return item.closeDelay;
    if (item.mouseLeaveDelay !== undefined) return item.mouseLeaveDelay * 1000;
    return DEFAULT_CLOSE_DELAY;
  }, [item.closeDelay, item.mouseLeaveDelay]);

  const disabled = Boolean(item.disabled);

  const { isNativeButtonTriggerElement } = useNativeButton({
    children,
  });

  const childElement = isValidElement(children) ? children : null;
  const popupTriggerId =
    childElement &&
    (childElement as any).props['aria-haspopup'] !== undefined &&
    (childElement as any).props.id !== undefined
      ? (childElement as any).props.id
      : undefined;

  const renderTrigger = useCallback(
    (renderProps: unknown) => {
      // Base UI's trigger props include `type="button"` by default.
      // If we render into a non-<button> element, that prop is invalid and can warn.
      const resolvedProps = (() => {
        if (isNativeButtonTriggerElement) return renderProps as any;
        // eslint-disable-next-line unused-imports/no-unused-vars
        const { type, ref: triggerRef, ...triggerRest } = renderProps as any;
        return triggerRest;
      })();

      const childProps = (childElement as any).props;
      const mergedProps = mergeProps(restProps, childProps, resolvedProps);
      const shouldPreservePopupTriggerId =
        childProps['aria-haspopup'] !== undefined && childProps.id !== undefined;

      return cloneElement(childElement as any, {
        ...mergedProps,
        className: clsx(tooltipClasses('trigger'), mergedProps.className),
        id: shouldPreservePopupTriggerId ? childProps.id : mergedProps.id,
        ref: mergeRefs([getElementRef(childElement), (renderProps as any).ref, refProp]),
      });
    },
    [childElement, isNativeButtonTriggerElement, refProp, restProps],
  );

  // Don't render trigger behavior if no content

  if (item.title == null && !item.hotkey) {
    return children as any;
  }

  const triggerProps = {
    closeDelay: resolvedCloseDelay,
    delay: resolvedOpenDelay,
    disabled,
    ...item.triggerProps,
    id: popupTriggerId ?? item.triggerProps?.id,
    payload: item,
  };

  if (childElement) {
    return (
      <BaseTooltip.Trigger handle={group ?? undefined} {...triggerProps} render={renderTrigger} />
    );
  }

  return (
    <BaseTooltip.Trigger
      className={tooltipClasses('trigger')}
      handle={group ?? undefined}
      {...triggerProps}
      ref={refProp}
    >
      {children}
    </BaseTooltip.Trigger>
  );
};

TooltipInGroup.displayName = 'TooltipInGroup';
