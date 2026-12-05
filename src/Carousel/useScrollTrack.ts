import { useEffect, useLayoutEffect, useRef, useState } from 'react';

import { useEventCallback } from '@/hooks/useEventCallback';

const EDGE = 4;
const SETTLE_DELAY = 120;

interface ScrollTrackOptions {
  defaultIndex?: number;
  enabled: boolean;
  index?: number;
  onIndexChange?: (index: number) => void;
}

export const useScrollTrack = ({
  defaultIndex,
  enabled,
  index,
  onIndexChange,
}: ScrollTrackOptions) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const initialIndex = useRef(defaultIndex);
  const lastIndex = useRef(index ?? defaultIndex ?? 0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const slideNodes = () => Array.from(trackRef.current?.children ?? []) as HTMLElement[];

  const update = useEventCallback(() => {
    const element = trackRef.current;
    if (!element) return;
    setCanPrev(element.scrollLeft > EDGE);
    setCanNext(element.scrollLeft + element.clientWidth < element.scrollWidth - EDGE);
  });

  const nearest = useEventCallback(() => {
    const element = trackRef.current;
    if (!element) return 0;
    let best = 0;
    let bestDistance = Infinity;
    slideNodes().forEach((slide, slideIndex) => {
      const distance = Math.abs(slide.offsetLeft - element.offsetLeft - element.scrollLeft);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = slideIndex;
      }
    });
    return best;
  });

  const goTo = useEventCallback((target: number, smooth = true) => {
    const element = trackRef.current;
    const slides = slideNodes();
    const slide = slides[Math.max(0, Math.min(target, slides.length - 1))];
    if (!element || !slide) return;
    const left = slide.offsetLeft - element.offsetLeft;
    if (typeof element.scrollTo === 'function')
      element.scrollTo({ behavior: smooth ? 'smooth' : 'auto', left });
    else element.scrollLeft = left;
  });
  const next = useEventCallback(() => goTo(nearest() + 1));
  const prev = useEventCallback(() => goTo(nearest() - 1));

  useLayoutEffect(() => {
    if (!enabled) return;
    update();
    if (initialIndex.current) goTo(initialIndex.current, false);
  }, [enabled, goTo, update]);

  useEffect(() => {
    if (enabled && typeof index === 'number' && index !== nearest()) goTo(index);
  }, [enabled, goTo, index, nearest]);

  useEffect(() => {
    const element = trackRef.current;
    if (!enabled || !element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => update());
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, update]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const onScroll = () => {
    update();
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const current = nearest();
      if (current === lastIndex.current) return;
      lastIndex.current = current;
      onIndexChange?.(current);
    }, SETTLE_DELAY);
  };

  return { canNext, canPrev, goTo, next, onScroll, prev, trackRef };
};
