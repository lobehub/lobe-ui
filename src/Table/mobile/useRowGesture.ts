import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { useEventCallback } from '@/hooks/useEventCallback';

const LONG_PRESS_DELAY = 500;
const MOVE_TOLERANCE = 8;
const FLICK_VELOCITY = 0.4;
const CLICK_GRACE = 50;

interface RowGestureOptions {
  onLongPress?: () => void;
  onSwipe?: (open: boolean) => void;
  swiped: boolean;
}

interface Press {
  base: number;
  dragging: boolean;
  sign: 1 | -1;
  time: number;
  timer?: ReturnType<typeof setTimeout>;
  x: number;
  y: number;
}

export const useRowGesture = ({ onLongPress, onSwipe, swiped }: RowGestureOptions) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const skipClick = useRef(false);
  const [revealed, setRevealed] = useState(false);

  const place = (offset: number, animated: boolean) => {
    const content = contentRef.current;
    if (!content) return;
    content.style.transition = animated ? '' : 'none';
    content.style.translate = offset === 0 ? '' : `${offset}px`;
  };
  const actionsWidth = () => actionsRef.current?.offsetWidth ?? 0;
  const direction = () =>
    contentRef.current && getComputedStyle(contentRef.current).direction === 'rtl' ? -1 : 1;

  useLayoutEffect(() => {
    place(swiped ? -actionsWidth() * direction() : 0, true);
  }, [swiped]);

  useEffect(() => () => clearTimeout(press.current?.timer), []);

  const release = () => {
    clearTimeout(press.current?.timer);
    press.current = null;
    if (skipClick.current) setTimeout(() => (skipClick.current = false), CLICK_GRACE);
  };

  const onPointerDown = useEventCallback((event: PointerEvent<HTMLElement>) => {
    skipClick.current = false;
    if (!event.isPrimary || event.button !== 0) return;
    const sign = direction();
    press.current = {
      base: swiped ? -actionsWidth() : 0,
      dragging: false,
      sign,
      time: event.timeStamp,
      timer: onLongPress
        ? setTimeout(() => {
            skipClick.current = true;
            press.current = null;
            onLongPress();
          }, LONG_PRESS_DELAY)
        : undefined,
      x: event.clientX,
      y: event.clientY,
    };
  });

  const onPointerMove = useEventCallback((event: PointerEvent<HTMLElement>) => {
    const current = press.current;
    if (!current) return;
    const dx = (event.clientX - current.x) * current.sign;
    const dy = event.clientY - current.y;
    if (!current.dragging) {
      if (Math.hypot(dx, dy) <= MOVE_TOLERANCE) return;
      clearTimeout(current.timer);
      if (!onSwipe || Math.abs(dy) >= Math.abs(dx) || (dx > 0 && !swiped)) {
        press.current = null;
        return;
      }
      current.dragging = true;
      skipClick.current = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      setRevealed(true);
    }
    const offset = Math.min(0, Math.max(-actionsWidth(), current.base + dx));
    place(offset * current.sign, false);
  });

  const onPointerUp = useEventCallback((event: PointerEvent<HTMLElement>) => {
    const current = press.current;
    release();
    if (!current?.dragging) return;
    const dx = (event.clientX - current.x) * current.sign;
    const velocity = dx / Math.max(1, event.timeStamp - current.time);
    const open =
      Math.abs(velocity) > FLICK_VELOCITY ? velocity < 0 : current.base + dx < -actionsWidth() / 2;
    place(open ? -actionsWidth() * current.sign : 0, true);
    onSwipe?.(open);
  });

  const onPointerCancel = useEventCallback(() => {
    const dragging = press.current?.dragging;
    release();
    if (dragging) place(swiped ? -actionsWidth() * direction() : 0, true);
  });

  const onClickCapture = useEventCallback((event: MouseEvent<HTMLElement>) => {
    if (!skipClick.current) return;
    skipClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  });

  return {
    actionsRef,
    contentRef,
    handlers: { onClickCapture, onPointerCancel, onPointerDown, onPointerMove, onPointerUp },
    revealed,
  };
};
