'use client';

import clsx from 'clsx';
import { SendHorizontal } from 'lucide-react';
import { memo } from 'react';

import Button from '@/Button';
import { withDefaultAppearance } from '@/Button/appearance';

import { mobileChatSendButtonClasses } from '../stable';
import type { ChatSendButtonProps } from '../type';

const ChatSendButton = memo<ChatSendButtonProps>(
  ({ ref, className, loading, onStop, onSend, ...rest }) => {
    return (
      <Button
        className={clsx(mobileChatSendButtonClasses(), className)}
        icon={SendHorizontal}
        loading={loading}
        ref={ref}
        onClick={(e) => {
          e.preventDefault();
          if (loading) {
            onStop?.(e);
          } else {
            onSend?.(e);
          }
        }}
        {...rest}
        {...withDefaultAppearance(rest, { color: 'primary', variant: 'solid' })}
      />
    );
  },
);

ChatSendButton.displayName = 'ChatSendButton';

export default ChatSendButton;
