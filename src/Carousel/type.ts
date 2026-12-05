import type { ComponentProps, ReactNode, Ref } from 'react';

export interface CarouselRef {
  goTo: (index: number) => void;
  next: () => void;
  prev: () => void;
}

export interface CarouselArrowRenderProps {
  'aria-label': string;
  'className': string;
  'direction': 'prev' | 'next';
  /** The carousel cannot move this way: at either end without `loop`, or a scroll row at its edge. */
  'disabled': boolean;
  'onClick': () => void;
}

export type CarouselLayout = 'slide' | 'scroll';

export interface CarouselProps extends Omit<ComponentProps<'div'>, 'children' | 'ref'> {
  /** `slide` layout: animate the viewport to the active slide's height. */
  adaptiveHeight?: boolean;
  /**
   * Renders the previous / next arrow in place of the default round button; return `undefined` to
   * keep the default.
   */
  arrowRender?: (props: CarouselArrowRenderProps) => ReactNode;
  /**
   * Previous / next arrows. Off by default in the `slide` layout; on by default in the `scroll`
   * layout, where they hide at either end.
   */
  arrows?: boolean;
  /** `slide` layout: `true` (5s) or an interval in ms. */
  autoplay?: boolean | number;
  children?: ReactNode;
  defaultIndex?: number;
  /** `slide` layout: pill dots under the slides. */
  dots?: boolean;
  index?: number;
  /**
   * `slide`: one full-width slide at a time with dots (and optional arrows, autoplay, loop).
   * `scroll`: slides at their own width in a row that scrolls sideways and snaps (`snap`,
   * `slideGap`), with arrows that hide at either end; `index` / `onIndexChange` and the ref follow
   * the slide nearest the start. `autoplay`, `dots`, `loop`, `adaptiveHeight` and `pauseOnHover`
   * apply to `slide` only.
   * @default 'slide'
   */
  layout?: CarouselLayout;
  /** `slide` layout: wrap around at either end. */
  loop?: boolean;
  onIndexChange?: (index: number) => void;
  /** `slide` layout: pause `autoplay` while hovered. */
  pauseOnHover?: boolean;
  ref?: Ref<CarouselRef>;
  /**
   * `scroll` layout: gap between slides in pixels.
   * @default 8
   */
  slideGap?: number;
  /**
   * `scroll` layout: how slides snap after a scroll (`scroll-snap-type`).
   * @default 'proximity'
   */
  snap?: 'none' | 'proximity' | 'mandatory';
}
