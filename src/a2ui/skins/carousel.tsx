import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { CarouselArrowRenderProps } from '@/Carousel/type';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/layout.tsx` Carousel and
// CarouselItem: a snapping row of slides, 32px round arrows 4px in from the edges.
const styles = stylex.create({
  arrow: {
    borderColor: a2ui.fg10,
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    padding: 0,
    transitionDuration: '0.15s',
    transitionProperty: 'opacity',
    alignItems: 'center',
    backgroundColor: a2ui.surface2,
    boxShadow: a2ui.shadowSm,
    boxSizing: 'border-box',
    color: a2ui.fg,
    cursor: 'pointer',
    display: 'flex',
    fontFamily: 'inherit',
    fontSize: 16,
    justifyContent: 'center',
    lineHeight: 1,
    insetBlockStart: '50%',
    position: 'absolute',
    transform: 'translateY(-50%)',
    zIndex: 1,
    height: 32,
    width: 32,
  },
  arrowHidden: {
    cursor: 'default',
    opacity: 0,
    pointerEvents: 'none',
  },
  arrowNext: {
    insetInlineEnd: 4,
  },
  arrowPrev: {
    insetInlineStart: 4,
  },
  slide: {
    gap: 16,
    display: 'flex',
    flexDirection: 'column',
  },
  track: {
    outlineColor: { 'default': null, ':focus-visible': a2ui.info },
  },
});

const renderArrow = ({ direction, disabled, onClick, ...rest }: CarouselArrowRenderProps) => (
  <button
    {...rest}
    disabled={disabled}
    type="button"
    {...styleProps(
      [
        styles.arrow,
        direction === 'prev' ? styles.arrowPrev : styles.arrowNext,
        disabled && styles.arrowHidden,
      ],
      rest.className,
    )}
    onClick={(event) => {
      event.stopPropagation();
      onClick();
    }}
  >
    {direction === 'prev' ? '‹' : '›'}
  </button>
);

export const carouselSkin: SkinRegistry['carousel'] = {
  props: { arrowRender: renderArrow, layout: 'scroll' },
  styles: () => ({
    root: a2uiStyles.base,
    slide: styles.slide,
    track: styles.track,
  }),
};
