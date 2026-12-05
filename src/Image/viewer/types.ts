import type { ImagePreviewOptions } from '../type';
import type { Size, ZoomPolicy } from './geometry';

export interface ResolvedPreviewOptions extends Omit<
  ImagePreviewOptions,
  'autoZoomThreshold' | 'defaultZoom' | 'maxScale'
> {
  autoZoomThreshold: number;
  defaultZoom: ZoomPolicy;
  maxScale: number;
  /**
   * Image pixels per CSS pixel at the size the source was captured. Raster
   * previews leave it unset and the viewer assumes the screen's
   * devicePixelRatio; vector sources pass 1.
   */
  pixelRatio?: number;
}

export interface ViewerEntry {
  alt: string;
  id: string;
  natural: Size;
  options: ResolvedPreviewOptions;
  previewSrc?: string;
  src: string;
}

export type GetViewerEntries = () => ViewerEntry[];

export const entryFromImage = (
  id: string,
  element: HTMLImageElement,
  options: ResolvedPreviewOptions,
  previewSrc?: string,
): ViewerEntry => ({
  alt: element.alt,
  id,
  natural: { height: element.naturalHeight, width: element.naturalWidth },
  options,
  previewSrc,
  src: element.currentSrc || element.src,
});
