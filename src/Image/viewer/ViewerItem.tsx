'use client';

import type { LightboxZoomRef } from '@ramka/react/lightbox';
import * as Lightbox from '@ramka/react/lightbox';
import { memo, type SyntheticEvent, useCallback } from 'react';

import { mediaLayout, type Rotation, type Size } from './geometry';
import type { ViewerEntry } from './types';
import { DOUBLE_CLICK_WINDOW } from './useViewerInput';

const WHEEL_SENSITIVITY = 450;

export interface ViewerItemProps {
  doubleClickZoom: number;
  entry: ViewerEntry;
  flipX: boolean;
  flipY: boolean;
  index: number;
  label: string;
  natural: Size;
  onMedia: (index: number, node: HTMLElement | null) => void;
  onNatural: (index: number, size: Size) => void;
  onZoom: (index: number, zoom: number) => void;
  onZoomRef: (index: number, ref: LightboxZoomRef | null) => void;
  rotation: Rotation;
}

export const ViewerItem = memo<ViewerItemProps>(
  ({
    doubleClickZoom,
    entry,
    flipX,
    flipY,
    index,
    label,
    natural,
    onMedia,
    onNatural,
    onZoom,
    onZoomRef,
    rotation,
  }) => {
    const fillViewport = !!entry.previewSrc && entry.previewSrc !== entry.src;
    const { box, imageStyle, maxWidth } = mediaLayout(natural, rotation, fillViewport, {
      flipX,
      flipY,
    });

    const handleLoad = useCallback(
      (event: SyntheticEvent<HTMLImageElement>) => {
        const { naturalHeight, naturalWidth } = event.currentTarget;
        if (naturalWidth && naturalHeight)
          onNatural(index, { height: naturalHeight, width: naturalWidth });
      },
      [index, onNatural],
    );
    const zoomRef = useCallback(
      (ref: LightboxZoomRef | null) => onZoomRef(index, ref),
      [index, onZoomRef],
    );
    const mediaRef = useCallback(
      (node: HTMLDivElement | null) => onMedia(index, node),
      [index, onMedia],
    );
    const handleZoom = useCallback((zoom: number) => onZoom(index, zoom), [index, onZoom]);

    return (
      <Lightbox.Slide className="lobe-image-viewer-slide">
        <Lightbox.Item aria-label={label} index={index} itemId={entry.id}>
          <Lightbox.Zoom
            scrollToZoom
            className="lobe-image-viewer-zoom"
            doubleClickDelay={DOUBLE_CLICK_WINDOW}
            maxZoom={entry.options.maxScale}
            ref={zoomRef}
            wheelSensitivity={WHEEL_SENSITIVITY}
            zoomStep={doubleClickZoom}
            onZoomChange={handleZoom}
          >
            <Lightbox.Media
              className="lobe-image-viewer-media"
              height={box?.height}
              ref={mediaRef}
              style={maxWidth === undefined ? undefined : { maxWidth }}
              width={box?.width}
            >
              <img
                alt={entry.alt}
                className="lobe-image-viewer-image"
                draggable={false}
                src={entry.previewSrc ?? entry.src}
                style={imageStyle}
                onLoad={handleLoad}
              />
            </Lightbox.Media>
          </Lightbox.Zoom>
        </Lightbox.Item>
      </Lightbox.Slide>
    );
  },
);

ViewerItem.displayName = 'ViewerItem';
