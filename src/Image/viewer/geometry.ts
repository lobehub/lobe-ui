import type { CSSProperties } from 'react';

export interface Size {
  height: number;
  width: number;
}

export interface Rect {
  height: number;
  width: number;
  x: number;
  y: number;
}

export type Rotation = 0 | 90 | 180 | 270;

export type ZoomPolicy = 'auto' | 'actual' | 'fit';

export const MIN_SCALE = 1;
export const DEFAULT_MAX_SCALE = 8;
export const DEFAULT_AUTO_ZOOM_THRESHOLD = 2;

export const normalizeRotation = (degrees: number): Rotation =>
  (((degrees % 360) + 360) % 360) as Rotation;

const isQuarterTurn = (rotate: Rotation) => rotate === 90 || rotate === 270;

const effectiveSize = (natural: Size, rotate: Rotation): Size =>
  isQuarterTurn(rotate) ? { height: natural.width, width: natural.height } : natural;

export const naturalScale = (natural: Size, fitRect: Rect, rotate: Rotation): number =>
  effectiveSize(natural, rotate).width / fitRect.width;

export const doubleClickZoom = (natural: Size, fitRect: Rect, rotate: Rotation): number =>
  Math.max(2, naturalScale(natural, fitRect, rotate));

const WHEEL_LINE_HEIGHT = 16;

export const normalizeWheelDelta = (deltaY: number, deltaMode: number, pageHeight: number) => {
  if (deltaMode === 1) return deltaY * WHEEL_LINE_HEIGHT;
  if (deltaMode === 2) return deltaY * pageHeight;
  return deltaY;
};

// The scale the viewer opens at, relative to the fitted box, so MIN_SCALE is
// always still fit.
//
// `pixelRatio` is how many image pixels made one CSS pixel when the image was
// captured. Up to that ratio fit still shows the image at least at its captured
// size with every pixel intact — a 2x screenshot fitted on a 2x screen looks as
// it did on screen — so auto stays at fit, where 100% would only double it.
export const resolveInitialScale = (
  policy: ZoomPolicy,
  natural: Size,
  fitRect: Rect,
  rotate: Rotation,
  threshold: number = DEFAULT_AUTO_ZOOM_THRESHOLD,
  pixelRatio: number = 1,
): number => {
  if (policy === 'fit') return MIN_SCALE;

  const target = naturalScale(natural, fitRect, rotate);
  if (!Number.isFinite(target) || target <= 0) return MIN_SCALE;
  if (policy === 'auto' && (target <= pixelRatio || target > threshold)) return MIN_SCALE;

  // Without the no-upscale cap (fillViewport) the fitted box can be larger than
  // the image, so target can land below the zoom floor.
  return Math.max(MIN_SCALE, target);
};

export interface MediaLayout {
  box?: Size;
  imageStyle: CSSProperties;
  maxWidth?: number;
}

// The viewer's media host is sized to the rotated box, but the image inside it is
// laid out before its own rotation runs. For a quarter turn the image therefore
// takes the transposed box (the host is a size container) and is centered over
// it, so the rotated pixels land exactly on the host.
export const mediaLayout = (
  natural: Size,
  rotate: Rotation,
  fillViewport: boolean,
  flip: { flipX?: boolean; flipY?: boolean } = {},
): MediaLayout => {
  const transform = `rotate(${rotate}deg) scale(${flip.flipX ? -1 : 1}, ${flip.flipY ? -1 : 1})`;
  const imageStyle: CSSProperties = isQuarterTurn(rotate)
    ? {
        height: '100cqw',
        left: '50%',
        maxWidth: 'none',
        position: 'absolute',
        top: '50%',
        transform: `translate(-50%, -50%) ${transform}`,
        width: '100cqh',
      }
    : { transform };

  if (!(natural.width > 0 && natural.height > 0)) return { imageStyle };

  const box = effectiveSize(natural, rotate);
  return { box, imageStyle, maxWidth: fillViewport ? undefined : box.width };
};
