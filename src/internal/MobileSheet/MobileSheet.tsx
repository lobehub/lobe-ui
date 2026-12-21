'use client';

import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import {
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerPopup,
  DrawerPortal,
  DrawerRoot,
  DrawerTitle,
} from '@/Drawer';
import commonMessages from '@/i18n/resources/en/common';
import { useTranslation } from '@/i18n/useTranslation';

import { styles } from './style';
import { useKeyboardArea } from './useKeyboardArea';
import { useSheetGesture } from './useSheetGesture';

const SAFE_AREA = 'env(safe-area-inset-bottom, 0px)';

export interface MobileSheetProps {
  children?: ReactNode;
  className?: string;
  container?: HTMLElement;
  extra?: ReactNode;
  footer?: ReactNode;
  leading?: ReactNode;
  onClose: () => void;
  open: boolean;
  title: ReactNode;
  zIndex?: number;
}

const MobileSheet = ({
  children,
  className,
  container,
  extra,
  footer,
  leading,
  onClose,
  open,
  title,
  zIndex,
}: MobileSheetProps) => {
  const { t } = useTranslation(commonMessages);
  const { handlers, popupRef } = useSheetGesture(onClose);
  const keyboard = useKeyboardArea(open);
  const paddingBlockEnd = keyboard
    ? 12
    : footer
      ? `max(12px, ${SAFE_AREA})`
      : `calc(8px + ${SAFE_AREA})`;

  return (
    <DrawerRoot open={open} zIndex={zIndex} onOpenChange={(next) => !next && onClose()}>
      <DrawerPortal container={container}>
        <DrawerBackdrop />
        <DrawerPopup
          className={className}
          placement="bottom"
          ref={popupRef}
          popupStyle={{
            bottom: keyboard?.inset ?? 0,
            maxHeight: keyboard ? keyboard.height - 8 : '88dvh',
          }}
        >
          <DrawerHeader
            style={{
              cursor: 'grab',
              paddingBlock: '16px 8px',
              position: 'relative',
              touchAction: 'none',
            }}
            {...handlers}
          >
            <span aria-hidden {...stylex.props(styles.grabber)} />
            {leading}
            <DrawerTitle className={stylex.props(styles.title).className}>{title}</DrawerTitle>
            {extra && <div style={{ flex: 'none', marginInlineStart: 'auto' }}>{extra}</div>}
            <DrawerClose aria-label={t('common.close')} />
          </DrawerHeader>
          <DrawerContent style={footer ? undefined : { paddingBlockEnd }}>
            <div {...stylex.props(styles.body)}>{children}</div>
          </DrawerContent>
          {footer && <DrawerFooter style={{ paddingBlockEnd }}>{footer}</DrawerFooter>}
        </DrawerPopup>
      </DrawerPortal>
    </DrawerRoot>
  );
};

export default MobileSheet;
