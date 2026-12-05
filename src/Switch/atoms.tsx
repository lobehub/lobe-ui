'use client';

import './style.css';

import { Switch } from '@base-ui/react/switch';
import type * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { animate, motionValue } from 'motion';
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import { createContext, use, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { useControlledState } from '@/hooks/useControlledState';
import type { SkinStyle } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { switchMarker } from './marker.stylex';
import { switchClasses } from './stable';
import { styles } from './style';
import type {
  SwitchChangeEventHandler,
  SwitchContextType,
  SwitchIconPosition,
  SwitchIconProps,
  SwitchRootProps,
  SwitchSize,
  SwitchThumbProps,
} from './type';

const THUMB_METRICS: Record<
  SwitchSize,
  { checkedX: number; pressedCheckedX: number; pressedWidth: number; width: number }
> = {
  default: { checkedX: 14, pressedCheckedX: 10, pressedWidth: 22, width: 18 },
  small: { checkedX: 12, pressedCheckedX: 8, pressedWidth: 16, width: 12 },
};

const rootSizeStyles = { default: styles.rootDefault, small: styles.rootSmall };
const thumbSizeStyles = { default: styles.thumbDefault, small: styles.thumbSmall };

const THUMB_SPRING = { damping: 24, stiffness: 360, type: 'spring' as const };

const SwitchContext = createContext<SwitchContextType | null>(null);

export const useSwitchContext = () => {
  const context = use(SwitchContext);
  if (!context) {
    throw new Error('useSwitchContext must be used within a SwitchRoot');
  }
  return context;
};

type SwitchRootInternalProps = Omit<SwitchRootProps, 'onCheckedChange' | 'onClick'> & {
  onCheckedChange?: SwitchChangeEventHandler;
  onClick?: SwitchChangeEventHandler;
  xstyle?: SkinStyle;
};

export const SwitchRoot = ({
  checked,
  className,
  defaultChecked,
  onCheckedChange,
  onClick,
  onKeyDown,
  onKeyUp,
  onPointerCancel,
  onPointerDown,
  onPointerLeave,
  onPointerUp,
  size = 'default',
  children,
  disabled,
  readOnly,
  required,
  inputRef,
  id,
  name,
  style,
  xstyle,
  ...rest
}: SwitchRootInternalProps) => {
  const [isPressed, setIsPressed] = useState(false);
  const lastEventRef = useRef<MouseEvent<HTMLButtonElement> | KeyboardEvent<HTMLButtonElement>>(
    null,
  );

  const [isChecked, setIsChecked] = useControlledState(defaultChecked ?? false, {
    defaultValue: defaultChecked,
    onChange: (value: boolean) => {
      if (lastEventRef.current) {
        onCheckedChange?.(value, lastEventRef.current);
      }
    },
    value: checked,
  });

  const contextValue = useMemo(
    () => ({
      isChecked: Boolean(isChecked),
      isPressed,
      setIsChecked: (value: boolean) => setIsChecked(value),
      setIsPressed,
    }),
    [isChecked, isPressed, setIsChecked],
  );

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    lastEventRef.current = event;
    onClick?.(!isChecked, event);
  };

  const isInteractive = !disabled && !readOnly;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      lastEventRef.current = event;
    }
    if (event.key === ' ' && isInteractive) {
      setIsPressed(true);
    }
    onKeyDown?.(event);
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === ' ') {
      setIsPressed(false);
    }
    onKeyUp?.(event);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (isInteractive) {
      setIsPressed(true);
    }
    onPointerDown?.(event);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    setIsPressed(false);
    onPointerUp?.(event);
  };

  const handlePointerCancel = (event: PointerEvent<HTMLButtonElement>) => {
    setIsPressed(false);
    onPointerCancel?.(event);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    setIsPressed(false);
    onPointerLeave?.(event);
  };

  return (
    <SwitchContext value={contextValue}>
      <Switch.Root
        nativeButton
        checked={isChecked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        id={id}
        inputRef={inputRef}
        name={name}
        readOnly={readOnly}
        required={required}
        render={
          <button
            {...toDataAttributes({ size })}
            {...rest}
            {...styleProps(
              [switchMarker, focusRing.info, styles.root, rootSizeStyles[size], xstyle],
              clsx(switchClasses(), className),
              style,
            )}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onPointerCancel={handlePointerCancel}
            onPointerDown={handlePointerDown}
            onPointerLeave={handlePointerLeave}
            onPointerUp={handlePointerUp}
          />
        }
        onCheckedChange={setIsChecked}
      >
        {children}
      </Switch.Root>
    </SwitchContext>
  );
};

SwitchRoot.displayName = 'SwitchRoot';

type SwitchThumbInternalProps = SwitchThumbProps & {
  xstyle?: SkinStyle;
};

export const SwitchThumb = ({
  className,
  size = 'default',
  stretchOnPress = true,
  style,
  children,
  xstyle,
  ...rest
}: SwitchThumbInternalProps) => {
  const { isChecked, isPressed } = useSwitchContext();
  const ref = useRef<HTMLSpanElement>(null);

  const metrics = useMemo(() => {
    const base = THUMB_METRICS[size];
    return stretchOnPress
      ? base
      : { ...base, pressedCheckedX: base.checkedX, pressedWidth: base.width };
  }, [size, stretchOnPress]);
  // Track travel: the fixed metric, or the measured width when the root grows (inner text).
  const [travel, setTravel] = useState(metrics.checkedX);
  useLayoutEffect(() => {
    const root = ref.current?.parentElement;
    if (!root) return;
    const measure = () => {
      const width = root.clientWidth;
      // root padding 2px each side
      setTravel(
        width > 0 ? Math.max(metrics.checkedX, width - 4 - metrics.width) : metrics.checkedX,
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [metrics]);
  const extra = travel - metrics.checkedX;
  const targetX = isChecked ? (isPressed ? metrics.pressedCheckedX : metrics.checkedX) + extra : 0;
  const targetWidth = isPressed ? metrics.pressedWidth : metrics.width;

  const [values] = useState(() => ({
    width: motionValue(targetWidth),
    x: motionValue(targetX),
  }));

  // animated keys stay referentially stable so React never rewrites mid-flight inline values
  const [initialStyle] = useState<CSSProperties>(
    () =>
      ({
        '--switch-x': `${targetX}px`,
        ...(stretchOnPress && { width: targetWidth }),
      }) as CSSProperties,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const unsubscribeX = values.x.on('change', (x) => {
      el.style.setProperty('--switch-x', `${x}px`);
    });
    const unsubscribeWidth = stretchOnPress
      ? values.width.on('change', (width) => {
          el.style.setProperty('width', `${width}px`);
        })
      : undefined;
    return () => {
      unsubscribeX();
      unsubscribeWidth?.();
    };
  }, [values, stretchOnPress]);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const transition = reduceMotion ? { duration: 0 } : THUMB_SPRING;
    const animations = [
      animate(values.x, targetX, transition),
      animate(values.width, targetWidth, transition),
    ];
    return () => {
      for (const animation of animations) animation.stop();
    };
  }, [values, targetX, targetWidth]);

  return (
    <Switch.Thumb
      render={
        <span
          {...rest}
          ref={ref}
          {...styleProps(
            [styles.thumb, thumbSizeStyles[size], xstyle],
            clsx(switchClasses('thumb'), className),
            {
              ...initialStyle,
              ...style,
            },
          )}
        >
          {children}
        </span>
      }
    />
  );
};

SwitchThumb.displayName = 'SwitchThumb';

const iconPositionStyles: Record<SwitchIconPosition, stylex.StyleXStyles> = {
  left: styles.iconLeft,
  right: styles.iconRight,
  thumb: styles.iconThumb,
};

export const SwitchIcon = ({
  children,
  className,
  position,
  size: _size,
  style,
  ...rest
}: SwitchIconProps) => {
  return (
    <span
      {...styleProps(
        [styles.icon, iconPositionStyles[position]],
        clsx(switchClasses('content'), className),
        style,
      )}
      {...rest}
    >
      {children}
    </span>
  );
};

SwitchIcon.displayName = 'SwitchIcon';

export { switchStyles } from './style';
