'use client';

import { createContext, memo, use, useCallback, useMemo, useRef } from 'react';

import type { ImagePreviewOptions, PreviewGroupProps } from './type';
import { ImageViewerRoot } from './viewer/ImageViewer';
import { entryFromImage, type ResolvedPreviewOptions, type ViewerEntry } from './viewer/types';

export interface PreviewGroupEntry {
  getElement: () => HTMLImageElement | null;
  id: string;
  options?: ResolvedPreviewOptions;
  previewSrc?: string;
  src: string;
}

interface PreviewGroupContextValue {
  getEntries: () => PreviewGroupEntry[];
  markOpener: (id: string) => void;
  preview?: boolean | ImagePreviewOptions;
  register: (entry: PreviewGroupEntry) => () => void;
}

const PreviewGroupContext = createContext<PreviewGroupContextValue | null>(null);

export const usePreviewGroupContext = () => use(PreviewGroupContext);

const compareEntries = (a: PreviewGroupEntry, b: PreviewGroupEntry) => {
  const elementA = a.getElement();
  const elementB = b.getElement();
  if (!elementA || !elementB) return 0;
  const position = elementA.compareDocumentPosition(elementB);
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
  if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
  return 0;
};

const PreviewGroup = memo<PreviewGroupProps>(({ children, enable = true, preview }) => {
  const entriesRef = useRef(new Map<string, PreviewGroupEntry>());
  const openerIdRef = useRef<string | null>(null);

  const register = useCallback((entry: PreviewGroupEntry) => {
    entriesRef.current.set(entry.id, entry);
    return () => {
      entriesRef.current.delete(entry.id);
    };
  }, []);

  const getEntries = useCallback(() => [...entriesRef.current.values()].sort(compareEntries), []);

  const getViewerEntries = useCallback((): ViewerEntry[] => {
    const result: ViewerEntry[] = [];
    for (const entry of getEntries()) {
      const element = entry.getElement();
      if (element && entry.options)
        result.push(entryFromImage(entry.id, element, entry.options, entry.previewSrc));
    }
    return result;
  }, [getEntries]);

  const markOpener = useCallback((id: string) => {
    openerIdRef.current = id;
  }, []);

  const handleOpenChange = useCallback((open: boolean) => {
    const entry = openerIdRef.current ? entriesRef.current.get(openerIdRef.current) : undefined;
    entry?.options?.onOpenChange?.(open);
  }, []);

  const value = useMemo<PreviewGroupContextValue>(
    () => ({ getEntries, markOpener, preview, register }),
    [getEntries, markOpener, preview, register],
  );

  if (!enable) return children;

  return (
    <PreviewGroupContext value={value}>
      <ImageViewerRoot getEntries={getViewerEntries} onOpenChange={handleOpenChange}>
        {children}
      </ImageViewerRoot>
    </PreviewGroupContext>
  );
});

PreviewGroup.displayName = 'PreviewGroup';

export default PreviewGroup;
