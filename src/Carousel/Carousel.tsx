'use client';

import clsx from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Children,
  isValidElement,
  memo,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { ActionIconImpl as ActionIcon } from '@/ActionIcon/ActionIcon';
import { useControlledState } from '@/hooks/useControlledState';
import { useEventCallback } from '@/hooks/useEventCallback';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { carouselClasses } from './stable';
import { styles } from './style';
import type { CarouselArrowRenderProps, CarouselProps } from './type';
import { useScrollTrack } from './useScrollTrack';

const DEFAULT_INTERVAL = 5000;
const SWIPE_THRESHOLD = 40;
const ARROW_SIZE = { blockSize: 28, borderRadius: '50%', size: 16 };

const Carousel = memo<CarouselProps>((rawProps) => {
  const [props, skin] = useSkin('carousel', rawProps);
  const {
    adaptiveHeight = false,
    arrowRender,
    arrows,
    autoplay = false,
    children,
    className,
    defaultIndex = 0,
    dots = true,
    index,
    layout = 'slide',
    loop = true,
    onIndexChange,
    onPointerEnter,
    onPointerLeave,
    pauseOnHover = true,
    ref,
    slideGap = 8,
    snap = 'proximity',
    style,
    ...rest
  } = props;
  const isScroll = layout === 'scroll';
  const showArrows = arrows ?? isScroll;
  const slides = Children.toArray(children);
  const count = slides.length;
  const keys = slides.map((slide, slideIndex) =>
    isValidElement(slide) && slide.key !== null ? slide.key : slideIndex,
  );
  const [mergedIndex, setMergedIndex] = useControlledState(defaultIndex, {
    onChange: onIndexChange,
    value: index,
  });
  const current = Math.min(Math.max(mergedIndex, 0), Math.max(count - 1, 0));
  const scroll = useScrollTrack({ defaultIndex, enabled: isScroll, index, onIndexChange });

  const [hovered, setHovered] = useState(false);
  const [height, setHeight] = useState<number>();
  const slidesRef = useRef<(HTMLDivElement | null)[]>([]);
  const swipeStartXRef = useRef<number | null>(null);

  const goTo = useEventCallback((target: number) => {
    if (isScroll) return scroll.goTo(target);
    if (count === 0) return;
    const next = loop
      ? ((target % count) + count) % count
      : Math.min(Math.max(target, 0), count - 1);
    if (next !== current) setMergedIndex(next);
  });
  const next = useEventCallback(() => (isScroll ? scroll.next() : goTo(current + 1)));
  const prev = useEventCallback(() => (isScroll ? scroll.prev() : goTo(current - 1)));

  useImperativeHandle(ref, () => ({ goTo, next, prev }), [goTo, next, prev]);

  const interval = autoplay === true ? DEFAULT_INTERVAL : autoplay || 0;
  const paused = pauseOnHover && hovered;
  const atEnd = !loop && current >= count - 1;

  useEffect(() => {
    if (isScroll || !interval || paused || count < 2 || atEnd) return;
    const timer = setTimeout(next, interval);
    return () => clearTimeout(timer);
  }, [isScroll, interval, paused, count, atEnd, current, next]);

  useLayoutEffect(() => {
    const slide = slidesRef.current[current];
    if (isScroll || !adaptiveHeight || !slide) return;
    setHeight(slide.offsetHeight);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => setHeight(slide.offsetHeight));
    observer.observe(slide);
    return () => observer.disconnect();
  }, [isScroll, adaptiveHeight, current, count]);

  const renderArrow = (direction: CarouselArrowRenderProps['direction']) => {
    const isPrev = direction === 'prev';
    const disabled = isScroll
      ? !(isPrev ? scroll.canPrev : scroll.canNext)
      : isPrev
        ? !loop && current === 0
        : atEnd;
    const info: CarouselArrowRenderProps = {
      'aria-label': isPrev ? 'Previous slide' : 'Next slide',
      'className': carouselClasses(direction),
      direction,
      disabled,
      'onClick': isPrev ? prev : next,
    };
    const custom = arrowRender?.(info);
    if (custom !== undefined) return custom;
    return (
      <ActionIcon
        aria-label={info['aria-label']}
        className={info.className}
        disabled={disabled}
        icon={isPrev ? ChevronLeft : ChevronRight}
        size={ARROW_SIZE}
        xstyle={[
          styles.arrow,
          isPrev ? styles.arrowPrev : styles.arrowNext,
          isScroll && disabled && styles.arrowHidden,
          skin.arrow,
        ]}
        onClick={info.onClick}
      />
    );
  };

  return (
    <div
      aria-roledescription="carousel"
      role="region"
      {...toDataAttributes({ layout })}
      {...styleProps(
        [styles.root, isScroll && styles.rootScroll, skin.root],
        clsx(carouselClasses(), className),
        style,
      )}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      {...rest}
    >
      <div
        {...styleProps(
          [isScroll ? styles.viewportScroll : styles.viewport, skin.viewport],
          carouselClasses('viewport'),
        )}
        style={!isScroll && adaptiveHeight && height !== undefined ? { height } : undefined}
        onPointerCancel={() => {
          swipeStartXRef.current = null;
        }}
        onPointerDown={(event) => {
          if (!isScroll && event.pointerType !== 'mouse') swipeStartXRef.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (swipeStartXRef.current === null) return;
          const delta = event.clientX - swipeStartXRef.current;
          swipeStartXRef.current = null;
          if (Math.abs(delta) < SWIPE_THRESHOLD) return;
          if (delta < 0) next();
          else prev();
        }}
      >
        <div
          aria-live={isScroll ? undefined : interval && !paused ? 'off' : 'polite'}
          ref={scroll.trackRef}
          tabIndex={isScroll ? 0 : undefined}
          {...styleProps(
            [
              styles.track,
              isScroll ? styles.trackScroll : adaptiveHeight && styles.trackAdaptive,
              skin.track,
            ],
            carouselClasses('track'),
          )}
          style={
            isScroll
              ? { gap: slideGap, scrollSnapType: snap === 'none' ? undefined : `x ${snap}` }
              : { transform: `translateX(-${current * 100}%)` }
          }
          onScroll={isScroll ? scroll.onScroll : undefined}
        >
          {slides.map((slide, slideIndex) => {
            const hidden = !isScroll && slideIndex !== current;
            return (
              <div
                aria-hidden={hidden || undefined}
                aria-label={`${slideIndex + 1} of ${count}`}
                aria-roledescription="slide"
                key={keys[slideIndex]}
                {...styleProps(
                  [styles.slide, isScroll && styles.slideScroll, skin.slide],
                  carouselClasses('slide'),
                )}
                inert={hidden}
                role="group"
                ref={(node) => {
                  slidesRef.current[slideIndex] = node;
                }}
              >
                {slide}
              </div>
            );
          })}
        </div>
        {showArrows && count > 1 && (
          <>
            {renderArrow('prev')}
            {renderArrow('next')}
          </>
        )}
      </div>
      {!isScroll && dots && count > 1 && (
        <div {...styleProps([styles.dots, skin.dots], carouselClasses('dots'))}>
          {slides.map((_, dotIndex) => (
            <button
              aria-current={dotIndex === current || undefined}
              aria-label={`Go to slide ${dotIndex + 1}`}
              key={keys[dotIndex]}
              {...styleProps([styles.dot, skin.dot], carouselClasses('dot'))}
              type="button"
              onClick={() => goTo(dotIndex)}
            />
          ))}
        </div>
      )}
    </div>
  );
});

Carousel.displayName = 'Carousel';

export default Carousel;
