import { describe, expect, it } from 'vitest';

import {
  doubleClickZoom,
  mediaLayout,
  naturalScale,
  normalizeRotation,
  resolveInitialScale,
} from './geometry';

describe('naturalScale', () => {
  it('computes the ratio of natural pixels to fit pixels', () => {
    const fitRect = { height: 576, width: 1152, x: 0, y: 0 };
    expect(naturalScale({ height: 2000, width: 4000 }, fitRect, 0)).toBeCloseTo(4000 / 1152, 10);
  });

  it('uses the swapped natural dimension when rotated', () => {
    const natural = { height: 2000, width: 4000 };
    const fitRect = { height: 752, width: 376, x: 0, y: 0 };
    expect(naturalScale(natural, fitRect, 90)).toBeCloseTo(2000 / 376, 10);
  });

  it('is 1 when a small image is rendered at its natural size', () => {
    const natural = { height: 300, width: 400 };
    const fitRect = { height: 300, width: 400, x: 0, y: 0 };
    expect(naturalScale(natural, fitRect, 0)).toBe(1);
  });
});

describe('normalizeRotation', () => {
  it.each([
    [0, 0],
    [90, 90],
    [180, 180],
    [270, 270],
    [360, 0],
    [450, 90],
    [-90, 270],
    [-180, 180],
    [-270, 90],
    [-360, 0],
    [-450, 270],
    [720, 0],
    [-720, 0],
  ])('normalizes %i to %i', (input, expected) => {
    expect(normalizeRotation(input)).toBe(expected);
  });
});

describe('resolveInitialScale', () => {
  const natural = { height: 800, width: 1600 };
  const fitRect = { height: 576, width: 1152, x: 24, y: 112 };

  it('always opens at the zoom floor under the fit policy', () => {
    expect(resolveInitialScale('fit', natural, fitRect, 0)).toBe(1);
  });

  it('opens at natural size under the actual policy', () => {
    expect(resolveInitialScale('actual', natural, fitRect, 0)).toBeCloseTo(1600 / 1152, 10);
  });

  it('opens at natural size under auto when the image is within the threshold', () => {
    expect(resolveInitialScale('auto', natural, fitRect, 0, 2)).toBeCloseTo(1600 / 1152, 10);
  });

  it('falls back to fit under auto when the image is far larger than the viewport', () => {
    const huge = { height: 2000, width: 4000 };
    expect(resolveInitialScale('auto', huge, fitRect, 0, 2)).toBe(1);
  });

  it('treats the threshold as inclusive', () => {
    const exact = { height: 1152, width: 2304 };
    expect(resolveInitialScale('auto', exact, fitRect, 0, 2)).toBeCloseTo(2, 10);
    expect(resolveInitialScale('auto', exact, fitRect, 0, 1.99)).toBe(1);
  });

  it('respects a caller-tuned threshold', () => {
    const huge = { height: 2000, width: 4000 };
    expect(resolveInitialScale('auto', huge, fitRect, 0, 4)).toBeCloseTo(4000 / 1152, 10);
  });

  it('never returns below the zoom floor when the fit rect upscales the image', () => {
    const small = { height: 200, width: 400 };
    expect(resolveInitialScale('actual', small, fitRect, 0)).toBe(1);
    expect(resolveInitialScale('auto', small, fitRect, 0, 2)).toBe(1);
  });

  it('keeps fit under auto while fit still shows the image at its captured size', () => {
    // On a 2x screen a 1600px capture was 800px wide; fitting it to 1152px
    // already draws it larger than that, every pixel intact.
    expect(resolveInitialScale('auto', natural, fitRect, 0, 2, 2)).toBe(1);
  });

  it('opens at natural size under auto once fit would shrink past the pixel ratio', () => {
    expect(resolveInitialScale('auto', natural, fitRect, 0, 2, 1.25)).toBeCloseTo(1600 / 1152, 10);
  });

  it('treats the pixel ratio as inclusive', () => {
    const exact = { height: 1152, width: 2304 };
    expect(resolveInitialScale('auto', exact, fitRect, 0, 2, 2)).toBe(1);
  });

  it('ignores the pixel ratio under the actual policy', () => {
    expect(resolveInitialScale('actual', natural, fitRect, 0, 2, 2)).toBeCloseTo(1600 / 1152, 10);
  });

  it('measures the rotated edge against the fit rect', () => {
    const portrait = { height: 1600, width: 800 };
    expect(resolveInitialScale('actual', portrait, fitRect, 90)).toBeCloseTo(1600 / 1152, 10);
  });

  it('falls back to the zoom floor when the fit rect has no width', () => {
    const empty = { height: 0, width: 0, x: 0, y: 0 };
    expect(resolveInitialScale('actual', natural, empty, 0)).toBe(1);
  });
});

describe('mediaLayout', () => {
  const natural = { height: 800, width: 1200 };

  it('keeps the natural box upright and caps it at the natural width', () => {
    const layout = mediaLayout(natural, 0, false);
    expect(layout.box).toEqual({ height: 800, width: 1200 });
    expect(layout.maxWidth).toBe(1200);
    expect(layout.imageStyle).toEqual({ transform: 'rotate(0deg) scale(1, 1)' });
  });

  it('transposes the box for a quarter turn and lays the image out on the transposed box', () => {
    const layout = mediaLayout(natural, 90, false);
    expect(layout.box).toEqual({ height: 1200, width: 800 });
    expect(layout.maxWidth).toBe(800);
    expect(layout.imageStyle).toMatchObject({
      height: '100cqw',
      transform: 'translate(-50%, -50%) rotate(90deg) scale(1, 1)',
      width: '100cqh',
    });
  });

  it('keeps the box upright for a half turn', () => {
    expect(mediaLayout(natural, 180, false).box).toEqual({ height: 800, width: 1200 });
  });

  it('mirrors the image without touching the box when flipped', () => {
    const layout = mediaLayout(natural, 0, false, { flipX: true, flipY: true });
    expect(layout.box).toEqual({ height: 800, width: 1200 });
    expect(layout.imageStyle.transform).toBe('rotate(0deg) scale(-1, -1)');
  });

  it('drops the no-upscale cap when the viewer fills the viewport', () => {
    expect(mediaLayout(natural, 0, true).maxWidth).toBeUndefined();
  });

  it('reports no box until the natural size is known', () => {
    const layout = mediaLayout({ height: 0, width: 0 }, 90, false);
    expect(layout.box).toBeUndefined();
    expect(layout.maxWidth).toBeUndefined();
  });
});

describe('doubleClickZoom', () => {
  const fit = { height: 500, width: 1000, x: 0, y: 0 };

  it('zooms to at least twice the fitted size', () => {
    expect(doubleClickZoom({ height: 250, width: 500 }, fit, 0)).toBe(2);
  });

  it('zooms to the natural size when that is larger', () => {
    expect(doubleClickZoom({ height: 1500, width: 3000 }, fit, 0)).toBe(3);
  });

  it('reads the natural size across a quarter turn', () => {
    expect(doubleClickZoom({ height: 4000, width: 500 }, fit, 90)).toBe(4);
  });
});
