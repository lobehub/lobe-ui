'use client';

import clsx from 'clsx';
import { ListFilter } from 'lucide-react';
import { use, useRef } from 'react';

import ActionIcon from '@/ActionIcon';
import {
  PopoverPopup,
  PopoverPortal,
  PopoverPositioner,
  PopoverRoot,
  PopoverTriggerElement,
} from '@/Popover';

import { styles } from '../style';
import { MeasureRowContext } from './context';
import { FILTER_CLS, sx } from './filterUtils';
import { type ColumnFilterOptions, useColumnFilter } from './useColumnFilter';

interface FilterDropdownProps<T> extends ColumnFilterOptions<T> {
  getPopupContainer?: (triggerNode: HTMLElement) => HTMLElement;
  label: string;
}

const FilterDropdown = <T,>({ getPopupContainer, label, ...options }: FilterDropdownProps<T>) => {
  const { column, locale } = options;
  const { filterDropdownProps = {}, filterIcon } = column;

  const inMeasureRow = use(MeasureRowContext);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { filtered, onOpenChange, open, renderContent } = useColumnFilter(options);

  const icon = typeof filterIcon === 'function' ? filterIcon(filtered) : (filterIcon ?? ListFilter);

  // Native `title` would need ActionIcon's tooltip, which can't sit inside the popover trigger;
  // the localized hint rides on `aria-description` instead.
  const trigger = (
    <ActionIcon
      active={filtered}
      aria-description={locale.filterTitle}
      aria-label={`Filter ${label}`}
      data-active={filtered || undefined}
      icon={icon}
      ref={triggerRef}
      size="small"
      className={clsx(
        sx(styles.filterButton),
        `${FILTER_CLS}-trigger`,
        filtered && sx(styles.filterActive),
      )}
      onClick={(event) => event.stopPropagation()}
    />
  );

  if (inMeasureRow) return trigger;

  const resolveContainer = filterDropdownProps.getPopupContainer ?? getPopupContainer;
  const container =
    open && resolveContainer && triggerRef.current
      ? resolveContainer(triggerRef.current)
      : undefined;

  return (
    <PopoverRoot open={open} onOpenChange={onOpenChange}>
      <PopoverTriggerElement>{trigger}</PopoverTriggerElement>
      <PopoverPortal container={container}>
        <PopoverPositioner
          className={filterDropdownProps.rootClassName}
          placement={filterDropdownProps.placement ?? 'bottomRight'}
          sideOffset={4}
          style={
            filterDropdownProps.zIndex === undefined
              ? undefined
              : { zIndex: filterDropdownProps.zIndex }
          }
        >
          <PopoverPopup
            className={clsx(sx(styles.filterPopup), filterDropdownProps.className)}
            style={filterDropdownProps.style}
          >
            <div className={clsx(sx(styles.filterDropdown), `${FILTER_CLS}-dropdown`)}>
              {renderContent()}
            </div>
          </PopoverPopup>
        </PopoverPositioner>
      </PopoverPortal>
    </PopoverRoot>
  );
};

export default FilterDropdown;
