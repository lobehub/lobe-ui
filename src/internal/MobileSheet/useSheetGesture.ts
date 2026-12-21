import { type PointerEvent, useRef } from 'react';

import { useEventCallback } from '@/hooks/useEventCallback';

const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 0.5;
const MIN_FLICK_DISTANCE = 16;

export const useSheetGesture = (onDismiss: () => void) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ time: number; y: number } | null>(null);

  // `translate` rather than `transform`, which motion owns for the enter and exit slide.
  const settle = () => {
    const popup = popupRef.current;
    if (!popup) return;
    popup.style.transition = 'translate 240ms cubic-bezier(0.32, 0.72, 0, 1)';
    popup.style.translate = '';
  };

  const onPointerDown = useEventCallback((event: PointerEvent<HTMLElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    if ((event.target as Element).closest('button, a, input')) return;
    start.current = { time: event.timeStamp, y: event.clientY };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    if (popupRef.current) popupRef.current.style.transition = 'none';
  });

  const onPointerMove = useEventCallback((event: PointerEvent<HTMLElement>) => {
    if (!start.current || !popupRef.current) return;
    popupRef.current.style.translate = `0 ${Math.max(0, event.clientY - start.current.y)}px`;
  });

  const onPointerUp = useEventCallback((event: PointerEvent<HTMLElement>) => {
    if (!start.current) return;
    const distance = event.clientY - start.current.y;
    const elapsed = event.timeStamp - start.current.time;
    start.current = null;
    const flicked = distance > MIN_FLICK_DISTANCE && distance / elapsed > DISMISS_VELOCITY;
    if (distance > DISMISS_DISTANCE || flicked) onDismiss();
    else settle();
  });

  const onPointerCancel = useEventCallback(() => {
    start.current = null;
    settle();
  });

  return { handlers: { onPointerCancel, onPointerDown, onPointerMove, onPointerUp }, popupRef };
};
