import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

import { sliderMarker } from './marker.stylex';

const reducedMotion = '@media (prefers-reduced-motion: reduce)';
const activeRing = `0 0 0 2px ${cssVar.colorPrimaryBorder}`;

export const styles = stylex.create({
  withInputSlider: {
    flex: '1',
  },
  field: {
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
  header: {
    gap: 8,
    alignItems: 'center',
    display: 'flex',
    fontSize: 13,
    justifyContent: 'space-between',
    lineHeight: 1.5,
  },
  label: {
    color: cssVar.colorTextSecondary,
    fontWeight: 500,
  },
  value: {
    color: cssVar.colorText,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 600,
  },
  control: {
    alignItems: 'center',
    display: 'flex',
    height: 20,
    width: '100%',
  },
  indicator: {
    borderRadius: 'inherit',
    backgroundColor: {
      default: cssVar.colorPrimary,
      [stylex.when.ancestor('[data-disabled]', sliderMarker)]: cssVar.colorTextQuaternary,
    },
  },
  root: {
    alignItems: 'center',
    cursor: { 'default': null, ':is([data-disabled])': 'not-allowed' },
    display: 'flex',
    width: '100%',
  },
  thumb: {
    'borderRadius': 100,
    'transition': `box-shadow 150ms ${cssVar.motionEaseOut}`,
    'backgroundColor': {
      default: cssVar.colorPrimary,
      [stylex.when.ancestor('[data-disabled]', sliderMarker)]: cssVar.colorTextQuaternary,
    },
    'boxShadow': {
      'default': `0 0 0 1px ${cssVar.colorBgContainer}`,
      ':hover:not([data-disabled] *)': activeRing,
      [stylex.when.ancestor('[data-dragging]', sliderMarker)]: activeRing,
    },
    'flexShrink': 0,
    'transitionDuration': { default: null, [reducedMotion]: '0s' },
    'height': 16,
    'width': 8,
    '::before': {
      content: "''",
      insetBlockStart: '50%',
      insetInlineStart: '50%',
      position: 'absolute',
      translate: '-50% -50%',
      height: 40,
      width: 24,
    },
  },
  track: {
    borderRadius: 100,
    backgroundColor: cssVar.colorFillSecondary,
    height: 4,
    width: '100%',
  },
});

export const sliderStyles = {
  withInputSlider: stylex.props(styles.withInputSlider).className ?? '',
  field: stylex.props(styles.field).className ?? '',
  header: stylex.props(styles.header).className ?? '',
  label: stylex.props(styles.label).className ?? '',
  value: stylex.props(styles.value).className ?? '',
  control: stylex.props(styles.control).className ?? '',
  indicator: stylex.props(styles.indicator).className ?? '',
  root: stylex.props(styles.root).className ?? '',
  thumb: stylex.props(styles.thumb).className ?? '',
  track: stylex.props(styles.track).className ?? '',
} satisfies Record<keyof typeof styles, string>;
