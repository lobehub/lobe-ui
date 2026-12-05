'use client';

import * as Lightbox from '@ramka/react/lightbox';
import { type ReactNode, type RefObject, useCallback, useId, useMemo, useState } from 'react';

import type { ImagePreviewOptions } from './type';
import { DEFAULT_AUTO_ZOOM_THRESHOLD, DEFAULT_MAX_SCALE } from './viewer/geometry';
import { ImageViewerRoot } from './viewer/ImageViewer';
import { entryFromImage, type ResolvedPreviewOptions, type ViewerEntry } from './viewer/types';

export interface UseImagePreviewResult {
  open: () => void;
  outlet: ReactNode;
}

export const useImagePreview = (
  elementRef: RefObject<HTMLImageElement | null>,
  options?: ImagePreviewOptions,
): UseImagePreviewResult => {
  const id = useId();
  const [handle] = useState(() => Lightbox.createHandle());
  const resolvedOptions = useMemo<ResolvedPreviewOptions>(
    () => ({
      autoZoomThreshold: DEFAULT_AUTO_ZOOM_THRESHOLD,
      defaultZoom: 'auto',
      maxScale: DEFAULT_MAX_SCALE,
      ...options,
    }),
    [options],
  );

  const getEntries = useCallback((): ViewerEntry[] => {
    const element = elementRef.current;
    if (!element) return [];
    return [entryFromImage(id, element, resolvedOptions, resolvedOptions.src)];
  }, [elementRef, id, resolvedOptions]);

  const open = useCallback(() => {
    if (elementRef.current) handle.open(id);
  }, [elementRef, handle, id]);

  return {
    open,
    outlet: (
      <ImageViewerRoot
        getEntries={getEntries}
        handle={handle}
        onOpenChange={resolvedOptions.onOpenChange}
      />
    ),
  };
};
