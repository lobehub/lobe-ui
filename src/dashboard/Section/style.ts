import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const styles = stylex.create({
  desc: {
    color: cssVar.colorTextSecondary,
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 1.45,
  },
  eyebrow: {
    color: cssVar.colorTextTertiary,
    fontSize: 13,
    lineHeight: 1.4,
  },
  header: {
    gap: 12,
    alignItems: 'center',
    display: 'flex',
    inlineSize: '100%',
    justifyContent: 'space-between',
  },
  heading: {
    gap: 4,
    display: 'flex',
    flexDirection: 'column',
  },
  more: {
    gap: 2,
    textDecoration: 'none',
    alignItems: 'center',
    color: { 'default': cssVar.colorTextSecondary, ':hover': cssVar.colorText },
    display: 'inline-flex',
    fontSize: 13,
  },
  titleRow: {
    alignItems: 'baseline',
    columnGap: 8,
    display: 'flex',
    flexWrap: 'wrap',
    minInlineSize: 0,
    rowGap: 2,
  },
  title: {
    margin: 0,
    color: cssVar.colorText,
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 1.4,
  },
});
