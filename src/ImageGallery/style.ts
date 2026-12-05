import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const styles = stylex.create({
  caption: {
    overflow: 'hidden',
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
    lineHeight: cssVar.lineHeightSM,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  feature: {
    gridColumn: 'span 2',
    gridRow: 'span 2',
  },
  featureItem: {
    flex: '1',
  },
  figure: {
    margin: 0,
    gap: 4,
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: 0,
  },
  item: {
    margin: 0,
    borderColor: cssVar.colorBorderSecondary,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: cssVar.colorFillTertiary,
    minInlineSize: 0,
    position: 'relative',
  },
  overlayCaption: {
    insetInline: 0,
    overflow: 'hidden',
    paddingInline: 10,
    // A dark fade under light text, the same in both themes: it sits on the photo, not the page.
    backgroundImage: `linear-gradient(to top, color-mix(in srgb, ${cssVar.colorBgSpotlight} 80%, transparent), transparent)`,
    color: `color-mix(in srgb, ${cssVar.colorTextLightSolid} 90%, transparent)`,
    fontSize: 11,
    fontWeight: 500,
    insetBlockEnd: 0,
    lineHeight: 1.5,
    paddingBlockEnd: '8px',
    paddingBlockStart: '24px',
    pointerEvents: 'none',
    position: 'absolute',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  root: {
    gap: 8,
    display: 'grid',
    inlineSize: '100%',
    minInlineSize: 0,
  },
  square: {
    aspectRatio: '1',
  },
});
