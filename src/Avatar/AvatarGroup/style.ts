import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const styles = stylex.create({
  avatar: {
    borderColor: cssVar.colorBgContainer,
    borderStyle: 'solid',
    borderWidth: 2,
  },
  root: {
    position: 'relative',
  },
  count: {
    color: cssVar.colorBgLayout,
    fontSize: '0.8em',
  },
  countRoot: {
    backgroundColor: cssVar.colorText,
  },
  label: {
    overflow: 'hidden',
    alignSelf: 'center',
    color: cssVar.colorTextSecondary,
    fontSize: cssVar.fontSizeSM,
    marginInlineStart: 8,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  item: {
    flex: 'none',
    display: 'inline-flex',
    position: 'relative',
  },
  badge: {
    display: 'flex',
    insetInlineEnd: 0,
    pointerEvents: 'none',
    position: 'absolute',
    transform: 'translate(40%, 30%)',
    bottom: 0,
  },
});
