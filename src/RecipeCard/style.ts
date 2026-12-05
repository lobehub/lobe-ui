import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

const WIDE = '@container (min-width: 520px)';

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` RecipeCard.
export const styles = stylex.create({
  chips: {
    gap: 6,
    display: 'flex',
    flexWrap: 'wrap',
  },
  column: {
    gap: 8,
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: 0,
  },
  content: {
    gap: {
      [WIDE]: 20,
      default: 16,
    },
    paddingInline: 16,
    display: 'grid',
    gridTemplateColumns: {
      [WIDE]: 'minmax(0, 0.9fr) minmax(0, 1.1fr)',
      default: 'minmax(0, 1fr)',
    },
    paddingBlockEnd: '16px',
    paddingBlockStart: '14px',
  },
  count: {
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
    fontVariantNumeric: 'tabular-nums',
  },
  cover: {
    overflow: 'hidden',
    backgroundColor: cssVar.colorFillQuaternary,
    blockSize: 160,
    position: 'relative',
  },
  coverFade: {
    inset: 0,
    backgroundImage: `linear-gradient(to top, ${cssVar.colorBgElevated}, color-mix(in srgb, ${cssVar.colorBgElevated} 45%, transparent), color-mix(in srgb, ${cssVar.colorBgElevated} 10%, transparent))`,
    position: 'absolute',
  },
  done: {
    color: cssVar.colorTextSecondary,
    textDecorationColor: cssVar.colorFill,
    textDecorationLine: 'line-through',
  },
  header: {
    gap: 8,
    paddingInline: 16,
    display: 'flex',
    flexDirection: 'column',
  },
  headerNoCover: {
    paddingBlockStart: 16,
  },
  headerWithCover: {
    marginBlockStart: -40,
    position: 'relative',
  },
  img: {
    blockSize: '100%',
    display: 'block',
    inlineSize: '100%',
    objectFit: 'cover',
  },
  ingredient: {
    borderRadius: cssVar.borderRadiusSM,
    gap: 10,
    paddingBlock: 6,
    paddingInline: 4,
    alignItems: 'flex-start',
    backgroundColor: { 'default': null, ':hover': cssVar.colorFillQuaternary },
    cursor: 'pointer',
    display: 'flex',
    transitionDuration: '150ms',
    transitionProperty: 'background-color',
  },
  ingredientText: {
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
    transitionDuration: '150ms',
    transitionProperty: 'color',
  },
  label: {
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
  },
  list: {
    margin: 0,
    padding: 0,
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
  },
  progress: {
    borderRadius: 999,
    overflow: 'hidden',
    backgroundColor: cssVar.colorFillSecondary,
    blockSize: 3,
  },
  progressBar: {
    borderRadius: 999,
    backgroundColor: cssVar.colorPrimary,
    blockSize: '100%',
    transitionDuration: '300ms',
    transitionProperty: 'width',
  },
  root: {
    borderColor: `var(--lobe-fill-border, ${cssVar.colorFill})`,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: cssVar.colorBgContainer,
    color: cssVar.colorText,
    containerType: 'inline-size',
    fontFamily: cssVar.fontFamily,
    fontSize: cssVar.fontSize,
    inlineSize: '100%',
    lineHeight: cssVar.lineHeight,
    minInlineSize: 0,
  },
  sectionHead: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
  },
  step: {
    gap: 10,
    display: 'flex',
  },
  stepNumber: {
    borderRadius: 999,
    borderStyle: 'solid',
    borderWidth: 0,
    alignItems: 'center',
    backgroundColor: cssVar.colorFillSecondary,
    blockSize: 20,
    color: cssVar.colorText,
    display: 'flex',
    flexShrink: 0,
    fontSize: cssVar.fontSizeSM,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: 500,
    inlineSize: 20,
    justifyContent: 'center',
  },
  steps: {
    margin: 0,
    padding: 0,
    gap: 12,
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
  },
  stepText: {
    color: cssVar.colorText,
    fontSize: cssVar.fontSize,
    lineHeight: cssVar.lineHeight,
  },
  title: {
    color: cssVar.colorTextHeading,
    fontSize: cssVar.fontSizeHeading4,
    fontWeight: 600,
    letterSpacing: 'normal',
    lineHeight: 1.375,
  },
});
