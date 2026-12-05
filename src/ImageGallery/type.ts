import type { CSSProperties, HTMLAttributes, Ref } from 'react';

import type { ImagePreviewOptions } from '@/Image';

export interface ImageGalleryItem {
  /** Alt text; defaults to the caption. */
  alt?: string;
  /** Shown under the image, or over its bottom edge with `captionPlacement="overlay"`. */
  caption?: string;
  url: string;
}

export interface ImageGalleryClassNames {
  caption?: string;
  item?: string;
  root?: string;
}

export interface ImageGalleryStyles {
  caption?: CSSProperties;
  item?: CSSProperties;
  root?: CSSProperties;
}

export type ImageGalleryCaptionPlacement = 'below' | 'overlay';

export interface ImageGalleryProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Where captions go: `below` each tile, or `overlay` on a dark fade over the bottom of the image.
   * @default 'below'
   */
  captionPlacement?: ImageGalleryCaptionPlacement;
  classNames?: ImageGalleryClassNames;
  /** Columns, 2 to 4. @default 3 */
  columns?: number;
  images: ImageGalleryItem[];
  /**
   * Click to open the lobe-ui image viewer, with the other images of the gallery a swipe away;
   * `false` turns it off.
   * @default true
   */
  preview?: boolean | ImagePreviewOptions;
  ref?: Ref<HTMLDivElement>;
  styles?: ImageGalleryStyles;
}
