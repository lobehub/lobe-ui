import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const styles = stylex.create({
  body: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  grabber: {
    borderRadius: 2,
    backgroundColor: cssVar.colorFill,
    insetBlockStart: 6,
    insetInlineStart: '50%',
    position: 'absolute',
    transform: 'translateX(-50%)',
    height: 4,
    width: 36,
  },
  title: {
    flex: '1',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
});
