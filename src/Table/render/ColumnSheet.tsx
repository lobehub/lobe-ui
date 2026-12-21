'use client';

import clsx from 'clsx';
import { ArrowDown, ArrowUp, Check, ChevronDown, ListFilter, RotateCcw } from 'lucide-react';
import { type MouseEvent, type ReactNode, use, useRef } from 'react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import MobileSheet from '@/internal/MobileSheet';
import { focusRing } from '@/styles/stylex/focusRing';

import type { FilterKeys } from '../pipeline/useFilter';
import { getNextSortOrder } from '../pipeline/useSorter';
import { styles } from '../style';
import type { SortOrder, TableLocale } from '../type';
import { MeasureRowContext } from './context';
import { FILTER_CLS, sx } from './filterUtils';
import { sheetStyles } from './sheetStyle';
import { type ColumnFilterOptions, useColumnFilter } from './useColumnFilter';

interface ColumnSheetProps<T> extends ColumnFilterOptions<T> {
  countFiltered: (columnKey: string, filteredKeys: FilterKeys) => number | undefined;
  getPopupContainer?: (triggerNode: HTMLElement) => HTMLElement;
  label: string;
  locale: TableLocale;
  onSort: (order: SortOrder | undefined) => void;
  order?: SortOrder;
  sheetTitle: ReactNode;
  sortDirections: SortOrder[];
  title: ReactNode;
}

const ColumnSheet = <T,>({
  countFiltered,
  getPopupContainer,
  label,
  onSort,
  order,
  sheetTitle,
  sortDirections,
  title,
  ...options
}: ColumnSheetProps<T>) => {
  const { column, columnKey, filterState, locale } = options;
  const {
    filterDropdown,
    filterDropdownProps = {},
    filterIcon,
    filters,
    sorter,
    sortIcon,
  } = column;
  const filterable = Boolean(filters || filterDropdown);

  const { t } = useTranslation(tableMessages);
  const inMeasureRow = use(MeasureRowContext);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const filter = useColumnFilter(options);
  const { filtered, open } = filter;

  const openSheet = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    if (event.currentTarget !== triggerRef.current && (event.target as Element).closest('button'))
      return;
    filter.onOpenChange(true);
  };

  const sortGlyph =
    sortIcon?.({ sortOrder: order ?? null }) ?? (order === 'ascend' ? ArrowUp : ArrowDown);
  const filterGlyph = typeof filterIcon === 'function' ? filterIcon(filtered) : filterIcon;
  const filteredCount = filters ? filterState?.filteredKeys?.length : undefined;

  const trigger = (
    <>
      <span className={sx(sheetStyles.headerTitle)} onClick={openSheet}>
        {title}
      </span>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        ref={triggerRef}
        type="button"
        aria-label={`${label}: ${[sorter && locale.sortTitle, filterable && t('table.filter')]
          .filter(Boolean)
          .join(', ')}`}
        className={clsx(
          sx(
            sheetStyles.headerButton,
            focusRing.info,
            (Boolean(order) || filtered) && sheetStyles.headerButtonActive,
          ),
          filterable && `${FILTER_CLS}-trigger`,
        )}
        onClick={openSheet}
      >
        {order && <Icon icon={sortGlyph} size={14} />}
        {filtered && <Icon icon={filterGlyph ?? ListFilter} size={14} />}
        {Boolean(filteredCount) && filteredCount}
        {!order && !filtered && <Icon icon={filterGlyph ?? ChevronDown} size={14} />}
      </button>
    </>
  );
  if (inMeasureRow) return trigger;

  const renderSort = () => {
    const directions = [...new Set(sortDirections.filter(Boolean))];
    const clearable = getNextSortOrder(sortDirections, sortDirections.at(-1)) === undefined;
    const choices: { icon: typeof ArrowUp; label: string; order: SortOrder | undefined }[] =
      directions.map((direction) => ({
        icon: direction === 'ascend' ? ArrowUp : ArrowDown,
        label: t(direction === 'ascend' ? 'table.sortAscending' : 'table.sortDescending'),
        order: direction,
      }));
    if (clearable)
      choices.push({ icon: RotateCcw, label: t('table.sortDefault'), order: undefined });
    return (
      <div aria-label={locale.sortTitle} role="radiogroup">
        {filterable && <div className={sx(sheetStyles.sectionTitle)}>{locale.sortTitle}</div>}
        {choices.map((choice) => {
          const checked = (order ?? undefined) === choice.order;
          return (
            <button
              aria-checked={checked}
              className={sx(sheetStyles.option, focusRing.info)}
              key={choice.order ?? 'none'}
              role="radio"
              type="button"
              onClick={() => {
                if (!checked) onSort(choice.order);
                // A filter draft may still be open below, so only a sort-only sheet closes itself.
                if (!filterable) filter.onOpenChange(false);
              }}
            >
              <Icon className={sx(sheetStyles.optionIcon)} icon={choice.icon} size={18} />
              <span className={sx(sheetStyles.optionLabel)}>{choice.label}</span>
              {checked && <Icon icon={Check} size={18} />}
            </button>
          );
        })}
      </div>
    );
  };

  const confirmText = () => {
    if (locale.filterConfirm !== t('table.filterConfirm')) return locale.filterConfirm;
    const count = countFiltered(columnKey, filter.selectedKeys);
    return count === undefined
      ? t('table.filterApply')
      : t('table.filterShowCount').replace('{count}', count.toLocaleString());
  };

  const resolveContainer = filterDropdownProps.getPopupContainer ?? getPopupContainer;
  const container =
    open && resolveContainer && triggerRef.current
      ? resolveContainer(triggerRef.current)
      : undefined;

  return (
    <>
      {trigger}
      <MobileSheet
        className={filterDropdownProps.rootClassName}
        container={container}
        open={open}
        title={sheetTitle}
        zIndex={filterDropdownProps.zIndex}
        footer={
          open &&
          filterable &&
          !filter.custom && (
            <>
              <Button
                className={sx(sheetStyles.footerButton)}
                disabled={filter.resetDisabled}
                size="large"
                onClick={() => filter.onReset()}
              >
                {locale.filterReset}
              </Button>
              <Button
                className={sx(sheetStyles.footerConfirm)}
                size="large"
                variant="primary"
                onClick={filter.onConfirm}
              >
                {confirmText()}
              </Button>
            </>
          )
        }
        onClose={() => filter.onOpenChange(false)}
      >
        {open && sorter && !filter.searching && renderSort()}
        {open && filterable && (
          <>
            {sorter && <div className={sx(sheetStyles.sectionTitle)}>{t('table.filter')}</div>}
            <div
              className={clsx(
                sx(styles.filterDropdown),
                `${FILTER_CLS}-dropdown`,
                filterDropdownProps.className,
              )}
            >
              {filter.renderContent(true)}
            </div>
          </>
        )}
      </MobileSheet>
    </>
  );
};

export default ColumnSheet;
