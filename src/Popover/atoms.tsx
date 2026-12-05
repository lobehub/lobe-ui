'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { Popover as BasePopover } from '@base-ui/react/popover';
import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import {
  cloneElement,
  type ComponentProps,
  type ComponentPropsWithRef,
  isValidElement,
  useState,
} from 'react';

import { FloatingLayerProvider } from '@/hooks/useFloatingLayer';
import { useNativeButton } from '@/hooks/useNativeButton';
import { getFloatingCollisionPadding } from '@/internal/floating';
import type { SkinStyle } from '@/styles/skin';
import { getElementRef } from '@/utils/getElementRef';
import { mergeRefs, useMergeRefs } from '@/utils/mergeRefs';
import { placementMap } from '@/utils/placement';

import { useLayerZIndex } from '../internal/zIndex';
import { PopoverArrowIcon } from './ArrowIcon';
import { usePopoverPortalContainer } from './PopoverPortal';
import { popoverClasses } from './stable';
import { styles } from './style';
import { type PopoverPlacement } from './type';

export const PopoverRoot = BasePopover.Root;
export const PopoverBackdrop = ({
  className,
  ...rest
}: ComponentProps<typeof BasePopover.Backdrop>) => (
  <BasePopover.Backdrop
    {...rest}
    className={(state) =>
      clsx(
        popoverClasses('backdrop'),
        typeof className === 'function' ? className(state) : className,
      )
    }
  />
);

export type PopoverTriggerElementProps = Omit<
  ComponentPropsWithRef<typeof BasePopover.Trigger>,
  'children' | 'render'
> & {
  children: ComponentProps<typeof BasePopover.Trigger>['children'];
};

export const PopoverTriggerElement = ({
  children,
  className,
  nativeButton,
  ref: refProp,
  ...rest
}: PopoverTriggerElementProps) => {
  const { isNativeButtonTriggerElement, resolvedNativeButton } = useNativeButton({
    children,
    nativeButton,
  });

  if (isValidElement(children)) {
    return (
      <BasePopover.Trigger
        {...rest}
        nativeButton={resolvedNativeButton}
        render={(props, state) => {
          // Base UI's trigger props include `type="button"` by default.
          // If we render into a non-<button> element, that prop is invalid and can warn.
          const resolvedProps = (() => {
            if (isNativeButtonTriggerElement) return props as any;
            // eslint-disable-next-line unused-imports/no-unused-vars
            const { type, ref: triggerRef, ...restProps } = props as any;
            return restProps;
          })();

          const mergedProps = mergeProps((children as any).props, resolvedProps);
          const baseClassName =
            typeof (mergedProps as any).className === 'function'
              ? (mergedProps as any).className(state)
              : (mergedProps as any).className;
          const extraClassName =
            typeof (className as any) === 'function' ? (className as any)(state) : className;

          return cloneElement(children as any, {
            ...mergedProps,
            className: clsx(popoverClasses('trigger'), baseClassName, extraClassName),
            ref: mergeRefs([getElementRef(children), (props as any).ref, refProp]),
          });
        }}
      />
    );
  }

  return (
    <BasePopover.Trigger
      {...rest}
      nativeButton={resolvedNativeButton}
      ref={refProp}
      className={(state) =>
        clsx(
          popoverClasses('trigger'),
          typeof className === 'function' ? className(state) : className,
        )
      }
    >
      {children}
    </BasePopover.Trigger>
  );
};

PopoverTriggerElement.displayName = 'PopoverTriggerElement';

export type PopoverPortalAtomProps = Omit<
  ComponentProps<typeof BasePopover.Portal>,
  'container'
> & {
  /**
   * Portal container. When not provided, it uses the shared container created by `usePopoverPortalContainer`.
   */
  container?: HTMLElement | null;
  /**
   * Root element used by `usePopoverPortalContainer` to create the default container.
   */
  root?: HTMLElement | ShadowRoot | null;
};

export const PopoverPortal = ({ container, root, children, ...rest }: PopoverPortalAtomProps) => {
  const defaultContainer = usePopoverPortalContainer(root);
  const resolvedContainer = container ?? defaultContainer;

  if (!resolvedContainer) return null;

  return (
    <BasePopover.Portal container={resolvedContainer} {...rest}>
      {children}
    </BasePopover.Portal>
  );
};

PopoverPortal.displayName = 'PopoverPortal';

export type PopoverPositionerAtomProps = ComponentProps<typeof BasePopover.Positioner> & {
  hoverTrigger?: boolean;
  placement?: PopoverPlacement;
};

export const PopoverPositioner = ({
  children,
  className,
  collisionPadding,
  hoverTrigger,
  placement,
  align,
  side,
  sideOffset,
  style,
  ...rest
}: PopoverPositionerAtomProps) => {
  const placementConfig = placement ? placementMap[placement] : undefined;
  const [positionerNode, setPositionerNode] = useState<HTMLDivElement | null>(null);
  const explicitZIndex =
    typeof style !== 'function' && style?.zIndex != null && typeof style.zIndex === 'number'
      ? style.zIndex
      : undefined;
  const { zIndex, ref: zRef } = useLayerZIndex<HTMLDivElement>('floating', explicitZIndex);
  const composedRef = useMergeRefs([setPositionerNode, zRef]);

  const resolvedStyle =
    typeof style === 'function'
      ? (state: any) => ({ zIndex, ...style(state) })
      : { zIndex, ...style };

  return (
    <BasePopover.Positioner
      align={align ?? placementConfig?.align ?? 'center'}
      collisionPadding={collisionPadding ?? getFloatingCollisionPadding()}
      data-hover-trigger={hoverTrigger || undefined}
      data-placement={placement}
      ref={composedRef as any}
      side={side ?? placementConfig?.side ?? 'bottom'}
      sideOffset={sideOffset ?? 6}
      style={resolvedStyle}
      className={(state) =>
        clsx(
          stylex.props(styles.positioner).className,
          popoverClasses('positioner'),
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...rest}
    >
      <FloatingLayerProvider value={positionerNode}>{children}</FloatingLayerProvider>
    </BasePopover.Positioner>
  );
};

PopoverPositioner.displayName = 'PopoverPositioner';

export type PopoverPopupAtomProps = ComponentProps<typeof BasePopover.Popup> & {
  xstyle?: SkinStyle;
};

export const PopoverPopup = ({ className, xstyle, ...rest }: PopoverPopupAtomProps) => {
  return (
    <BasePopover.Popup
      className={(state) =>
        clsx(
          stylex.props(styles.popup, xstyle).className,
          popoverClasses(),
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...rest}
    />
  );
};

PopoverPopup.displayName = 'PopoverPopup';

export type PopoverArrowAtomProps = ComponentProps<typeof BasePopover.Arrow>;

export const PopoverArrow = ({ className, children, ...rest }: PopoverArrowAtomProps) => {
  return (
    <BasePopover.Arrow
      className={(state) =>
        clsx(
          stylex.props(styles.arrow).className,
          popoverClasses('arrow'),
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...rest}
    >
      {children ?? PopoverArrowIcon}
    </BasePopover.Arrow>
  );
};

PopoverArrow.displayName = 'PopoverArrow';

export type PopoverViewportAtomProps = ComponentProps<typeof BasePopover.Viewport> & {
  xstyle?: SkinStyle;
};

export const PopoverViewport = ({ className, xstyle, ...rest }: PopoverViewportAtomProps) => {
  return (
    <BasePopover.Viewport
      className={(state) =>
        clsx(
          stylex.props(styles.viewport, xstyle).className,
          'lobe-popover-viewport',
          popoverClasses('viewport'),
          typeof className === 'function' ? className(state) : className,
        )
      }
      {...rest}
    />
  );
};

PopoverViewport.displayName = 'PopoverViewport';
