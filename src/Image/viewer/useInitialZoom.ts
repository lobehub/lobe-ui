'use client';

import type { LightboxZoomRef } from '@ramka/react/lightbox';
import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { resolveInitialScale, type Size } from './geometry';
import type { ViewerEntry } from './types';
import { ZOOM_EPSILON } from './useViewerInput';

const BEFORE_OPEN_BUDGET_MS = 200;

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

export type BeforeOpen = (signal: AbortSignal) => Promise<void>;

export interface UseInitialZoomOptions {
  activeRef: RefObject<number>;
  beforeOpenRef: RefObject<BeforeOpen | null>;
  entries: ViewerEntry[];
  mediaRegistryRef: RefObject<Map<number, HTMLElement>>;
  naturalsRef: RefObject<Size[]>;
  subscribeOpenComplete: (listener: () => void) => () => void;
  zoomRegistryRef: RefObject<Map<number, LightboxZoomRef>>;
}

export const useInitialZoom = ({
  activeRef,
  beforeOpenRef,
  entries,
  mediaRegistryRef,
  naturalsRef,
  subscribeOpenComplete,
  zoomRegistryRef,
}: UseInitialZoomOptions) => {
  const initialScalesRef = useRef(new Map<number, number>());

  const computeInitial = useCallback(
    (index: number): number | undefined => {
      const node = mediaRegistryRef.current.get(index);
      const target = entries[index];
      const size = naturalsRef.current[index];
      if (!node || !target || !size?.width || !node.offsetWidth) return;
      return resolveInitialScale(
        target.options.defaultZoom,
        size,
        { height: node.offsetHeight, width: node.offsetWidth, x: 0, y: 0 },
        0,
        target.options.autoZoomThreshold,
        target.options.pixelRatio ?? (window.devicePixelRatio || 1),
      );
    },
    [entries],
  );

  const applyInitialZoom = useCallback(
    (index: number) => {
      const initial = computeInitial(index);
      if (initial === undefined) return;
      initialScalesRef.current.set(index, initial);
      const ref = zoomRegistryRef.current.get(index);
      if (ref && initial > 1 + ZOOM_EPSILON && Math.abs(ref.zoom - initial) > ZOOM_EPSILON)
        ref.zoomTo(initial);
    },
    [computeInitial],
  );

  // The zoom engine loads lazily, so the opening scale is retried for a few
  // frames before the morph captures its destination; whatever is still missing
  // is applied once the open settles.
  useEffect(() => {
    beforeOpenRef.current = async (signal) => {
      const index = activeRef.current;
      const deadline = performance.now() + BEFORE_OPEN_BUDGET_MS;
      while (!signal.aborted && performance.now() < deadline) {
        const initial = computeInitial(index);
        if (initial !== undefined) {
          initialScalesRef.current.set(index, initial);
          if (initial <= 1 + ZOOM_EPSILON) return;
          zoomRegistryRef.current.get(index)?.zoomTo(initial, { rapid: true });
          if (Math.abs((zoomRegistryRef.current.get(index)?.zoom ?? 1) - initial) < ZOOM_EPSILON)
            return;
        }
        await nextFrame();
      }
    };
    return () => {
      beforeOpenRef.current = null;
    };
  }, [beforeOpenRef, computeInitial]);

  const openedRef = useRef(false);
  useEffect(
    () =>
      subscribeOpenComplete(() => {
        openedRef.current = true;
        applyInitialZoom(activeRef.current);
      }),
    [applyInitialZoom, subscribeOpenComplete],
  );

  return { applyInitialZoom, initialScalesRef, openedRef };
};
