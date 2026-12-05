'use client';

import type { NavigationSource } from '@ramka/react';
import type { LightboxZoomRef } from '@ramka/react/lightbox';
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
} from 'react';

export const ZOOM_EPSILON = 0.01;
export const DOUBLE_CLICK_WINDOW = 250;
const CLICK_SLOP = 4;

export interface UseViewerInputOptions {
  activeIndexRef: RefObject<number>;
  getActiveZoom: () => LightboxZoomRef | undefined;
  isDirty: () => boolean;
  navigate: (index: number, source: NavigationSource) => void;
  resetView: () => void;
  setOpen: (open: boolean) => void;
  total: number;
  zoomIn: () => void;
  zoomOut: () => void;
}

export const useViewerInput = ({
  activeIndexRef,
  getActiveZoom,
  isDirty,
  navigate,
  resetView,
  setOpen,
  total,
  zoomIn,
  zoomOut,
}: UseViewerInputOptions) => {
  const isDirtyRef = useRef(isDirty);
  isDirtyRef.current = isDirty;
  const getActiveZoomRef = useRef(getActiveZoom);
  getActiveZoomRef.current = getActiveZoom;

  const handleKeyDownCapture = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const consume = () => {
        event.preventDefault();
        event.stopPropagation();
      };

      if (event.key === 'Escape' && isDirtyRef.current()) {
        consume();
        resetView();
        return;
      }
      if (event.key === '0') {
        consume();
        resetView();
        return;
      }
      if (event.key === '+' || event.key === '=' || event.key === '-' || event.key === '_') {
        consume();
        if (event.key === '+' || event.key === '=') zoomIn();
        else zoomOut();
        return;
      }
      // A zoomed image would otherwise eat the arrows for panning; gallery
      // navigation wins, as it does at the fitted size.
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      if (step === 0 || total < 2 || (getActiveZoomRef.current()?.zoom ?? 1) <= 1 + ZOOM_EPSILON)
        return;
      consume();
      const target = activeIndexRef.current + step;
      if (target >= 0 && target < total) navigate(target, 'keyboard');
    },
    [activeIndexRef, navigate, resetView, total, zoomIn, zoomOut],
  );

  const pressRef = useRef<{ onImage: boolean; x: number; y: number } | null>(null);
  const pendingCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingClose = useCallback(() => {
    if (pendingCloseRef.current === null) return;
    clearTimeout(pendingCloseRef.current);
    pendingCloseRef.current = null;
  }, []);

  useEffect(() => cancelPendingClose, [cancelPendingClose]);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      cancelPendingClose();
      pressRef.current = {
        onImage: event.target instanceof HTMLImageElement,
        x: event.clientX,
        y: event.clientY,
      };
    },
    [cancelPendingClose],
  );

  const handleStageClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const press = pressRef.current;
      pressRef.current = null;
      if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > CLICK_SLOP)
        return;
      if (!(event.target instanceof HTMLImageElement || press?.onImage)) {
        setOpen(false);
        return;
      }
      // An image that is still as it opened closes on a single click; the
      // delay leaves room for the second click of a double-click zoom.
      if (event.detail > 1 || isDirtyRef.current()) return;
      pendingCloseRef.current = setTimeout(() => {
        pendingCloseRef.current = null;
        if (!isDirtyRef.current()) setOpen(false);
      }, DOUBLE_CLICK_WINDOW);
    },
    [setOpen],
  );

  return { handleKeyDownCapture, handlePointerDown, handleStageClick };
};
