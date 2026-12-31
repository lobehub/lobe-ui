import './style.css';

import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

export const textareaClassName = 'lobe-chat-input-area-textarea';

export const styles = stylex.create({
  container: {
    gap: 8,
    paddingInline: 0,
    display: 'flex',
    flexDirection: 'column',
    paddingBlockEnd: '12px',
    paddingBlockStart: '8px',
    position: 'relative',
    height: '100%',
  },
  fullscreen: {
    insetInline: 0,
    backgroundColor: cssVar.colorBgContainer,
    insetBlockEnd: 0,
    insetBlockStart: 0,
    position: 'absolute',
    zIndex: 10,
  },
  textareaContainer: {
    flex: '1',
    position: 'relative',
  },
});

export const sendButtonStyles = stylex.create({
  hint: {
    color: cssVar.colorTextDescription,
    display: {
      'default': 'flex',
      '@container chat-actions (width < 260px)': 'none',
      '@container chat-tools (width < 360px)': 'none',
    },
    fontSize: 12,
    marginRight: 12,
  },
});

export const actionBarStyles = stylex.create({
  left: {
    'overflowX': 'auto',
    'overflowY': 'hidden',
    '::-webkit-scrollbar': {
      backgroundColor: 'transparent',
      display: 'none',
      height: 0,
      width: 0,
    },
  },
  withTools: {
    containerName: 'chat-tools',
  },
  root: {
    overflow: 'hidden',
    containerName: 'chat-actions',
    containerType: 'inline-size',
    position: 'relative',
    width: '100%',
  },
});
