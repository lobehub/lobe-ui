import { type ReactNode } from 'react';

import { useIsXs } from '@/hooks/useIsXs';
import MobileSheet from '@/internal/MobileSheet';
import { PopoverPopup, PopoverPortal, PopoverPositioner, PopoverRoot } from '@/Popover';

export interface OptionPopoverProps {
  anchor: HTMLElement | null;
  children: ReactNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  sheetExtra?: ReactNode;
  title: ReactNode;
}

const OptionPopover = ({
  anchor,
  children,
  onOpenChange,
  open,
  sheetExtra,
  title,
}: OptionPopoverProps) => {
  const isXs = useIsXs();
  if (isXs) {
    return (
      <MobileSheet extra={sheetExtra} open={open} title={title} onClose={() => onOpenChange(false)}>
        {children}
      </MobileSheet>
    );
  }
  return (
    <PopoverRoot open={open && !!anchor} onOpenChange={(next) => onOpenChange(next)}>
      <PopoverPortal>
        <PopoverPositioner anchor={anchor} placement="bottomRight" sideOffset={4}>
          <PopoverPopup>{children}</PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </PopoverRoot>
  );
};

export default OptionPopover;
