import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const buttonPaddingInline = {
  large: 16,
  middle: 14,
  small: 8,
} as const;

const disabled = ':is(:disabled, [aria-disabled="true"])';
const hover = ':hover:not(:disabled, [aria-disabled="true"])';
const active = ':active:not(:disabled, [aria-disabled="true"])';
const hoverIdle = ':hover:not(:active, :disabled, [aria-disabled="true"])';
const hoverIdleClosed = ':hover:not(:active, :disabled, [aria-disabled="true"], [data-popup-open])';
const popupOpen = ':is([data-popup-open])';

const spin = stylex.keyframes({
  to: { transform: 'rotate(360deg)' },
});

const ease = 'cubic-bezier(0.32, 0.72, 0, 1)';

const errorHover = `color-mix(in srgb, ${cssVar.colorError} 88%, white)`;
const errorActive = `color-mix(in srgb, ${cssVar.colorError} 88%, black)`;
const borderHover = `color-mix(in srgb, ${cssVar.colorText} 8%, ${cssVar.colorFill})`;
const neutralWash = `linear-gradient(${cssVar.colorFillTertiary}, ${cssVar.colorFillTertiary})`;
const neutralWashActive = `linear-gradient(${cssVar.colorFillSecondary}, ${cssVar.colorFillSecondary})`;
const error10 = `color-mix(in srgb, ${cssVar.colorError} 10%, transparent)`;
const error12 = `color-mix(in srgb, ${cssVar.colorError} 12%, transparent)`;
const error16 = `color-mix(in srgb, ${cssVar.colorError} 16%, transparent)`;
const error18 = `color-mix(in srgb, ${cssVar.colorError} 18%, transparent)`;
const error22 = `color-mix(in srgb, ${cssVar.colorError} 22%, transparent)`;
const error40 = `color-mix(in srgb, ${cssVar.colorError} 40%, transparent)`;
const error65 = `color-mix(in srgb, ${cssVar.colorError} 65%, transparent)`;
const outlinedBg = `var(--lobe-outlined-bg, ${cssVar.colorBgContainer})`;
const errorOnContainer8 = `color-mix(in srgb, ${cssVar.colorError} 8%, ${outlinedBg})`;
const errorOnContainer14 = `color-mix(in srgb, ${cssVar.colorError} 14%, ${outlinedBg})`;
const slotEase = 'cubic-bezier(0.22, 1, 0.36, 1)';
const primary12 = `color-mix(in srgb, ${cssVar.colorPrimary} 12%, transparent)`;
const primary18 = `color-mix(in srgb, ${cssVar.colorPrimary} 18%, transparent)`;
const primary22 = `color-mix(in srgb, ${cssVar.colorPrimary} 22%, transparent)`;
const primary40 = `color-mix(in srgb, ${cssVar.colorPrimary} 40%, transparent)`;
const primary65 = `color-mix(in srgb, ${cssVar.colorPrimary} 65%, transparent)`;
const primaryOnContainer8 = `color-mix(in srgb, ${cssVar.colorPrimary} 8%, ${outlinedBg})`;
const primaryOnContainer14 = `color-mix(in srgb, ${cssVar.colorPrimary} 14%, ${outlinedBg})`;
// The neutral solid fill moves toward the page in both themes on hover and press.
const neutralSolidHover = `color-mix(in srgb, ${cssVar.colorText} 88%, ${cssVar.colorBgLayout})`;
const neutralSolidActive = `color-mix(in srgb, ${cssVar.colorText} 78%, ${cssVar.colorBgLayout})`;

export const styles = stylex.create({
  base: {
    borderColor: cssVar.colorBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    gap: 6,
    textDecoration: 'none',
    transition: `color 160ms ${ease}, background-color 160ms ${ease}, background-image 160ms ${ease}, border-color 160ms ${ease}, box-shadow 160ms ${ease}`,
    alignItems: 'center',
    boxSizing: 'border-box',
    cursor: { default: 'pointer', [disabled]: 'not-allowed' },
    display: 'inline-flex',
    fontWeight: 500,
    justifyContent: 'center',
    lineHeight: 1,
    opacity: { default: null, [disabled]: 0.5 },
    pointerEvents: { default: null, [disabled]: 'none' },
    position: 'relative',
    whiteSpace: 'nowrap',
  },

  sizeSmall: {
    '--button-padding-inline': `${buttonPaddingInline.small}px`,
    'borderRadius': cssVar.borderRadiusSM,
    'paddingInline': 'var(--button-padding-inline)',
    'fontSize': 12,
    'height': 24,
  },

  sizeMiddle: {
    '--button-padding-inline': `${buttonPaddingInline.middle}px`,
    'borderRadius': cssVar.borderRadiusSM,
    'paddingInline': 'var(--button-padding-inline)',
    'fontSize': 13,
    'height': 32,
  },

  sizeLarge: {
    '--button-padding-inline': `${buttonPaddingInline.large}px`,
    'borderRadius': cssVar.borderRadius,
    'paddingInline': 'var(--button-padding-inline)',
    'fontSize': 14,
    'height': 40,
  },

  outdentStart: {
    marginInlineStart: 'calc(var(--button-padding-inline) * -1)',
  },

  outdentEnd: {
    marginInlineEnd: 'calc(var(--button-padding-inline) * -1)',
  },

  shapeCircle: {
    borderRadius: '50%',
    paddingInline: 0,
  },

  shapeRound: {
    borderRadius: 999,
  },

  block: {
    width: '100%',
  },

  iconEnd: {
    flexDirection: 'row-reverse',
  },

  iconOnlySmall: {
    '--button-padding-inline': '0px',
    'paddingInline': 0,
    'width': 24,
  },

  iconOnlyMiddle: {
    '--button-padding-inline': '0px',
    'paddingInline': 0,
    'width': 32,
  },

  iconOnlyLarge: {
    '--button-padding-inline': '0px',
    'paddingInline': 0,
    'width': 40,
  },

  iconBox: {
    alignItems: 'center',
    display: 'inline-flex',
    justifyContent: 'center',
  },

  spinnerSlot: {
    overflow: 'visible',
    transition: `width 300ms ${slotEase}, margin 300ms ${slotEase}`,
    flexShrink: 0,
    marginInlineEnd: -6,
    position: 'relative',
    height: 12,
    width: 0,
  },

  spinnerSlotEnd: {
    marginInlineEnd: 0,
    marginInlineStart: -6,
  },

  spinnerSlotShow: {
    marginInlineEnd: 0,
    marginInlineStart: 0,
    width: 12,
  },

  spinnerVisual: {
    transition: `transform 180ms ${slotEase}, opacity 180ms ease-out`,
    insetBlockStart: 0,
    insetInlineStart: 0,
    opacity: 0,
    position: 'absolute',
    transform: 'scale(0.5)',
    transformOrigin: 'center',
    height: 12,
    width: 12,
  },

  spinnerVisualShow: {
    opacity: 1,
    transform: 'scale(1)',
  },

  variantDefault: {
    borderColor: { default: cssVar.colorFill, [hover]: borderHover },
    backgroundColor: outlinedBg,
    backgroundImage: {
      [active]: neutralWashActive,
      default: null,
      [hoverIdle]: neutralWash,
    },
    color: cssVar.colorText,
  },

  variantPrimary: {
    borderColor: {
      [active]: cssVar.colorPrimaryActive,
      default: cssVar.colorPrimary,
      [hoverIdleClosed]: cssVar.colorPrimaryHover,
      [popupOpen]: cssVar.colorPrimaryActive,
    },
    backgroundColor: {
      [active]: cssVar.colorPrimaryActive,
      default: cssVar.colorPrimary,
      [hoverIdleClosed]: cssVar.colorPrimaryHover,
      [popupOpen]: cssVar.colorPrimaryActive,
    },
    color: cssVar.colorBgLayout,
  },

  solidDefault: {
    borderColor: {
      [active]: neutralSolidActive,
      default: cssVar.colorText,
      [hoverIdleClosed]: neutralSolidHover,
      [popupOpen]: neutralSolidActive,
    },
    backgroundColor: {
      [active]: neutralSolidActive,
      default: cssVar.colorText,
      [hoverIdleClosed]: neutralSolidHover,
      [popupOpen]: neutralSolidActive,
    },
    color: cssVar.colorBgLayout,
  },

  variantDashed: {
    borderColor: { default: cssVar.colorFill, [hover]: borderHover },
    borderStyle: 'dashed',
    backgroundColor: outlinedBg,
    backgroundImage: {
      [active]: neutralWashActive,
      default: null,
      [hoverIdle]: neutralWash,
    },
    color: cssVar.colorText,
  },

  variantFill: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: cssVar.colorFill,
      default: cssVar.colorFillTertiary,
      [hoverIdle]: cssVar.colorFillSecondary,
    },
    color: cssVar.colorText,
  },

  // Text only: no surface in any state and no inline padding, so the label sits
  // flush with neighbouring copy. Hover and press only darken the text. A button
  // that needs a hover wash as its hit area is `borderless` (the ghost* styles).
  variantText: {
    '--button-padding-inline': '0px',
    'borderColor': 'transparent',
    'paddingInline': 0,
    'backgroundColor': 'transparent',
    'color': { default: cssVar.colorTextSecondary, [hover]: cssVar.colorText },
  },

  variantLink: {
    borderColor: 'transparent',
    paddingInline: 0,
    backgroundColor: 'transparent',
    color: { default: cssVar.colorPrimary, [hover]: cssVar.colorPrimaryHover },
  },

  primaryOutlined: {
    borderColor: { default: primary40, [hover]: primary65 },
    backgroundColor: {
      [active]: primaryOnContainer14,
      default: outlinedBg,
      [hoverIdle]: primaryOnContainer8,
    },
    backgroundImage: null,
    color: cssVar.colorPrimary,
  },

  primaryFill: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: primary22,
      default: primary12,
      [hoverIdle]: primary18,
    },
    color: cssVar.colorPrimary,
  },

  primaryInline: {
    color: { default: cssVar.colorPrimary, [hover]: cssVar.colorPrimaryHover },
  },

  dangerOutlined: {
    borderColor: { default: error40, [hover]: error65 },
    backgroundColor: {
      [active]: errorOnContainer14,
      default: outlinedBg,
      [hoverIdle]: errorOnContainer8,
    },
    backgroundImage: null,
    color: cssVar.colorError,
  },

  dangerSolid: {
    borderColor: {
      [active]: errorActive,
      default: cssVar.colorError,
      [hoverIdleClosed]: errorHover,
      [popupOpen]: errorActive,
    },
    backgroundColor: {
      [active]: errorActive,
      default: cssVar.colorError,
      [hoverIdleClosed]: errorHover,
      [popupOpen]: errorActive,
    },
    color: cssVar.colorBgLayout,
  },

  dangerFill: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: error22,
      default: error12,
      [hoverIdle]: error18,
    },
    color: cssVar.colorError,
  },

  dangerInline: {
    color: { default: cssVar.colorError, [hover]: errorHover },
  },

  /** @deprecated Unused since `text` lost its surface; kept for `buttonStyles.dangerText`. */
  dangerText: {
    backgroundColor: {
      [active]: error16,
      default: 'transparent',
      [hoverIdle]: error10,
    },
    color: cssVar.colorError,
  },

  ghostDefault: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: cssVar.colorFill,
      default: 'transparent',
      [hoverIdle]: cssVar.colorFillSecondary,
    },
    color: cssVar.colorText,
  },

  ghostPrimary: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: cssVar.colorFill,
      default: 'transparent',
      [hoverIdle]: cssVar.colorFillSecondary,
    },
    color: {
      [active]: cssVar.colorPrimaryActive,
      default: cssVar.colorPrimary,
      [hoverIdle]: cssVar.colorPrimaryHover,
    },
  },

  ghostDanger: {
    borderColor: 'transparent',
    backgroundColor: {
      [active]: error16,
      default: 'transparent',
      [hoverIdle]: error10,
    },
    color: cssVar.colorError,
  },

  spinner: {
    borderColor: 'currentcolor',
    borderRadius: '50%',
    borderStyle: 'solid',
    borderWidth: 1.5,
    animationDuration: '0.6s',
    animationIterationCount: 'infinite',
    animationName: spin,
    animationTimingFunction: 'linear',
    borderBlockStartColor: 'transparent',
    boxSizing: 'border-box',
    display: 'inline-block',
    flexShrink: 0,
    height: 12,
    width: 12,
  },
});

const hasHover = ':has(> :where(button, a):hover:not(:disabled, [aria-disabled="true"]))';
const hasActive = ':has(> :where(button, a):active:not(:disabled, [aria-disabled="true"]))';
const hasHoverOnly = `${hasHover}:not(${hasActive})`;
const first = ':first-of-type';
const last = ':last-of-type';

export const splitStyles = stylex.create({
  root: {
    display: 'inline-flex',
    flexDirection: 'row',
  },
  interactionDisabled: {
    opacity: 0.5,
  },
  solidPrimary: {
    '--lobe-split-button-fill': {
      default: null,
      [hasActive]: cssVar.colorPrimaryActive,
      [hasHoverOnly]: cssVar.colorPrimaryHover,
    },
  },
  solidDefault: {
    '--lobe-split-button-fill': {
      default: null,
      [hasActive]: neutralSolidActive,
      [hasHoverOnly]: neutralSolidHover,
    },
  },
  solidDanger: {
    '--lobe-split-button-fill': {
      default: null,
      [hasActive]: errorActive,
      [hasHoverOnly]: errorHover,
    },
  },
  item: {
    borderEndEndRadius: { default: null, [first]: 0 },
    borderEndStartRadius: { default: null, [last]: 0 },
    borderStartEndRadius: { default: null, [first]: 0 },
    borderStartStartRadius: { default: null, [last]: 0 },
    marginInlineStart: { default: null, [last]: -1 },
  },
  itemInteractionDisabled: {
    opacity: { default: null, [disabled]: 1 },
  },
  itemSolid: {
    // solid halves share one color, so the outline-merging overlap only adds a dark seam once each half is translucent (disabled)
    'marginInlineStart': { default: null, [last]: 0 },
    '::before': {
      insetBlock: { default: null, [last]: 0 },
      backgroundColor: { default: null, [last]: 'currentcolor' },
      content: { default: null, [last]: "''" },
      insetInlineStart: { default: null, [last]: 0 },
      opacity: { default: null, [last]: 0.2 },
      pointerEvents: { default: null, [last]: 'none' },
      position: { default: null, [last]: 'absolute' },
      width: { default: null, [last]: 1 },
    },
  },
  itemFillDanger: {
    borderColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorError})`,
      [popupOpen]: errorActive,
    },
    backgroundColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorError})`,
      [popupOpen]: errorActive,
    },
  },
  itemFillDefault: {
    borderColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorText})`,
      [popupOpen]: neutralSolidActive,
    },
    backgroundColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorText})`,
      [popupOpen]: neutralSolidActive,
    },
  },
  itemFillGhost: {
    borderColor: 'var(--lobe-split-button-fill, transparent)',
    backgroundColor: 'var(--lobe-split-button-fill, transparent)',
  },
  itemFillPrimary: {
    borderColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorPrimary})`,
      [popupOpen]: cssVar.colorPrimaryActive,
    },
    backgroundColor: {
      default: `var(--lobe-split-button-fill, ${cssVar.colorPrimary})`,
      [popupOpen]: cssVar.colorPrimaryActive,
    },
  },
});

export const buttonStyles = {
  base: stylex.props(styles.base).className ?? '',
  sizeSmall: stylex.props(styles.sizeSmall).className ?? '',
  sizeMiddle: stylex.props(styles.sizeMiddle).className ?? '',
  sizeLarge: stylex.props(styles.sizeLarge).className ?? '',
  outdentStart: stylex.props(styles.outdentStart).className ?? '',
  outdentEnd: stylex.props(styles.outdentEnd).className ?? '',
  shapeCircle: stylex.props(styles.shapeCircle).className ?? '',
  shapeRound: stylex.props(styles.shapeRound).className ?? '',
  block: stylex.props(styles.block).className ?? '',
  iconEnd: stylex.props(styles.iconEnd).className ?? '',
  iconOnlySmall: stylex.props(styles.iconOnlySmall).className ?? '',
  iconOnlyMiddle: stylex.props(styles.iconOnlyMiddle).className ?? '',
  iconOnlyLarge: stylex.props(styles.iconOnlyLarge).className ?? '',
  iconBox: stylex.props(styles.iconBox).className ?? '',
  spinnerSlot: stylex.props(styles.spinnerSlot).className ?? '',
  spinnerSlotEnd: stylex.props(styles.spinnerSlotEnd).className ?? '',
  spinnerSlotShow: stylex.props(styles.spinnerSlotShow).className ?? '',
  spinnerVisual: stylex.props(styles.spinnerVisual).className ?? '',
  spinnerVisualShow: stylex.props(styles.spinnerVisualShow).className ?? '',
  variantDefault: stylex.props(styles.variantDefault).className ?? '',
  variantPrimary: stylex.props(styles.variantPrimary).className ?? '',
  solidDefault: stylex.props(styles.solidDefault).className ?? '',
  variantDashed: stylex.props(styles.variantDashed).className ?? '',
  variantFill: stylex.props(styles.variantFill).className ?? '',
  variantText: stylex.props(styles.variantText).className ?? '',
  variantLink: stylex.props(styles.variantLink).className ?? '',
  primaryOutlined: stylex.props(styles.primaryOutlined).className ?? '',
  primaryFill: stylex.props(styles.primaryFill).className ?? '',
  primaryInline: stylex.props(styles.primaryInline).className ?? '',
  dangerOutlined: stylex.props(styles.dangerOutlined).className ?? '',
  dangerSolid: stylex.props(styles.dangerSolid).className ?? '',
  dangerFill: stylex.props(styles.dangerFill).className ?? '',
  dangerText: stylex.props(styles.dangerText).className ?? '',
  dangerInline: stylex.props(styles.dangerInline).className ?? '',
  ghostDefault: stylex.props(styles.ghostDefault).className ?? '',
  ghostPrimary: stylex.props(styles.ghostPrimary).className ?? '',
  ghostDanger: stylex.props(styles.ghostDanger).className ?? '',
  spinner: stylex.props(styles.spinner).className ?? '',
} satisfies Record<keyof typeof styles, string>;
