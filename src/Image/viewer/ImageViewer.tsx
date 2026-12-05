'use client';

import '../style.css';

import type { LightboxBeforeOpen, LightboxHandle } from '@ramka/react/lightbox';
import * as Lightbox from '@ramka/react/lightbox';
import { memo, type ReactNode, useCallback, useRef } from 'react';

import { useAppElement } from '@/ConfigProvider/AppElementContext';
import { useLayerZIndex } from '@/internal/zIndex';
import { ToastHost } from '@/Toast';

import type { GetViewerEntries } from './types';
import type { BeforeOpen } from './useInitialZoom';
import { ViewerBody } from './ViewerBody';

export interface ImageViewerRootProps {
  children?: ReactNode;
  getEntries: GetViewerEntries;
  handle?: LightboxHandle;
  onOpenChange?: (open: boolean) => void;
}

export const ImageViewerRoot = memo<ImageViewerRootProps>(
  ({ children, getEntries, handle, onOpenChange }) => {
    const appElement = useAppElement();
    const { ref: layerRef, zIndex } = useLayerZIndex<HTMLDivElement>('modal');
    const beforeOpenRef = useRef<BeforeOpen | null>(null);

    const handleBeforeOpen = useCallback<LightboxBeforeOpen>(
      ({ signal }) => beforeOpenRef.current?.(signal),
      [],
    );

    return (
      <Lightbox.Root handle={handle} onBeforeOpen={handleBeforeOpen} onOpenChange={onOpenChange}>
        {children}
        <Lightbox.Portal
          container={appElement ?? undefined}
          style={
            zIndex === undefined
              ? undefined
              : { isolation: 'isolate', position: 'relative', zIndex }
          }
        >
          <Lightbox.Backdrop className="lobe-image-viewer-backdrop" />
          <ViewerBody beforeOpenRef={beforeOpenRef} getEntries={getEntries} layerRef={layerRef} />
          <ToastHost root={appElement ?? undefined} />
        </Lightbox.Portal>
      </Lightbox.Root>
    );
  },
);

ImageViewerRoot.displayName = 'ImageViewerRoot';
