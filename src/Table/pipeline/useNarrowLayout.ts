import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { useEventCallback } from '@/hooks/useEventCallback';

import { EXPAND_COLUMN_WIDTH, SELECTION_COLUMN_WIDTH } from '../constants';
import type { NormalizedColumn } from './normalizeColumns';

const READABLE_COLUMN_WIDTH = 64;
const FALLBACK_COLUMN_WIDTH = 120;

const KIND_WIDTH: Record<string, number> = {
  expand: EXPAND_COLUMN_WIDTH,
  selection: SELECTION_COLUMN_WIDTH,
};

// `table-layout: fixed` gives the columns that set a width all of it first. In a narrow container
// the others can be left with nothing, and their text piles up in one spot.
export const getNarrowScrollWidth = <T>(
  leaves: readonly NormalizedColumn<T>[],
  containerWidth: number,
): number | undefined => {
  if (containerWidth <= 0) return undefined;
  let given = 0;
  let ratio = 0;
  let missing = 0;
  for (const { source, width } of leaves) {
    const value = Number.parseFloat(String(width ?? KIND_WIDTH[source.kind]));
    if (!value) missing += 1;
    else if (typeof width === 'string' && width.endsWith('%')) ratio += value / 100;
    else given += value;
  }
  if (missing === 0 || ratio >= 1) return undefined;
  const share = (containerWidth * (1 - ratio) - given) / missing;
  if (share >= READABLE_COLUMN_WIDTH) return undefined;
  return Math.ceil((given + missing * FALLBACK_COLUMN_WIDTH) / (1 - ratio));
};

export const useNarrowLayout = <T>(leaves: readonly NormalizedColumn<T>[], enabled: boolean) => {
  const containerWidth = useRef(0);
  const [scrollWidth, setScrollWidth] = useState<number>();
  const evaluate = useEventCallback(() =>
    setScrollWidth(getNarrowScrollWidth(leaves, containerWidth.current)),
  );
  const measureRef = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element || !enabled || typeof ResizeObserver === 'undefined') return;
      containerWidth.current = element.offsetWidth;
      const observer = new ResizeObserver(() => {
        containerWidth.current = element.offsetWidth;
        evaluate();
      });
      observer.observe(element);
      return () => observer.disconnect();
    },
    [enabled, evaluate],
  );
  useLayoutEffect(() => {
    if (enabled) evaluate();
  }, [enabled, evaluate, leaves]);
  return { measureRef, scrollWidth: enabled ? scrollWidth : undefined };
};
