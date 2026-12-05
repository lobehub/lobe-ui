import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

const fillBorder = `var(--lobe-fill-border, ${cssVar.colorFill})`;

// Layout adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx`
// EntityCard and Stars.
export const styles = stylex.create({
  actions: {
    gap: 8,
    display: 'flex',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  body: {
    flex: '1',
    gap: 4,
    paddingBlock: 12,
    paddingInline: 16,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  clamp3: {
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 3,
    display: '-webkit-box',
  },
  clickable: {
    cursor: 'pointer',
  },
  card: {
    borderColor: fillBorder,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    backgroundColor: cssVar.colorBgContainer,
    color: cssVar.colorText,
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
  },
  cardClickable: {
    borderColor: {
      'default': fillBorder,
      ':hover': `var(--lobe-fill-border-strong, ${cssVar.colorFillSecondary})`,
    },
  },
  description: {
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSize,
  },
  meta: {
    color: cssVar.colorText,
    fontWeight: 500,
    marginTop: 2,
  },
  title: {
    color: cssVar.colorTextHeading,
    fontSize: cssVar.fontSizeLG,
    fontWeight: 600,
  },
  head: {
    gap: 8,
    alignItems: 'center',
    display: 'flex',
    minWidth: 0,
  },
  horizontal: {
    gap: 12,
    alignSelf: 'start',
    flexDirection: 'row',
  },
  image: {
    flex: 'none',
    display: 'block',
    objectFit: 'cover',
    width: '100%',
  },
  imageHorizontal: {
    alignSelf: 'start',
    aspectRatio: '1 / 1',
    width: 120,
  },
  imageSlot: {
    flex: 'none',
    overflow: 'hidden',
  },
  rating: {
    gap: 4,
    alignItems: 'center',
    color: cssVar.colorTextDescription,
    display: 'inline-flex',
    fontSize: cssVar.fontSizeSM,
  },
  root: {
    overflow: 'hidden',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '100%',
    minWidth: 0,
  },
  star: {
    fill: 'currentColor',
    flex: 'none',
    display: 'block',
    height: '0.93em',
    width: '0.93em',
  },
  starEmpty: {
    color: cssVar.colorBorder,
  },
  starFill: {
    color: cssVar.colorWarning,
  },
  stars: {
    gap: 1,
    alignItems: 'center',
    display: 'inline-flex',
  },
  subtitle: {
    overflow: 'hidden',
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
});
