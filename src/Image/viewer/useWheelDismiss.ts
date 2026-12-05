'use client';

import { type RefObject, useCallback, useEffect, useRef, type WheelEvent } from 'react';

import { normalizeWheelDelta } from './geometry';

const CLOSE_THRESHOLD = 100;
const IDLE_MS = 300;

export interface UseWheelDismissOptions {
  close: () => void;
  isAtFloor: () => boolean;
  isOrientationClean: () => boolean;
}

export const useWheelDismiss = ({
  close,
  isAtFloor,
  isOrientationClean,
}: UseWheelDismissOptions) => {
  const optionsRef = useRef({ close, isAtFloor, isOrientationClean });
  optionsRef.current = { close, isAtFloor, isOrientationClean };
  const accumRef = useRef(0);
  const disarmedRef = useRef(false);
  const idleRef: RefObject<ReturnType<typeof setTimeout> | null> = useRef(null);

  useEffect(
    () => () => {
      if (idleRef.current !== null) clearTimeout(idleRef.current);
    },
    [],
  );

  // Captured before the zoom engine sees the event, so a wheel that zooms out
  // to the floor still counts as zooming and disarms the dismiss.
  return useCallback((event: WheelEvent<HTMLDivElement>) => {
    if (idleRef.current !== null) clearTimeout(idleRef.current);
    idleRef.current = setTimeout(() => {
      idleRef.current = null;
      accumRef.current = 0;
      disarmedRef.current = false;
    }, IDLE_MS);

    const { close, isAtFloor, isOrientationClean } = optionsRef.current;
    const delta = normalizeWheelDelta(event.deltaY, event.deltaMode, window.innerHeight);
    if (event.ctrlKey || event.metaKey || delta < 0 || !isAtFloor()) {
      disarmedRef.current = true;
      accumRef.current = 0;
      return;
    }
    if (disarmedRef.current || !isOrientationClean()) return;

    accumRef.current += delta;
    if (accumRef.current < CLOSE_THRESHOLD) return;
    accumRef.current = 0;
    close();
  }, []);
};
