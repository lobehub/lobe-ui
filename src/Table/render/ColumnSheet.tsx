'use client';

import clsx from 'clsx';
import { ArrowDown, ArrowUp, ChevronDown, EyeOff, ListFilter } from 'lucide-react';
import { type MouseEvent, type ReactNode, use, useRef } from 'react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import MobileSheet from '@/internal/MobileSheet';
import { focusRing } from '@/styles/stylex/focusRing';

import type { FiltersState } from '../pipeline/useFilter';
import { getNextSortOrder } from '../pipeline/useSorter';
import { styles } from '../style';
import type { SortOrder, TableLocale } from '../type';
import { MeasureRowContext } from './context';
import { FILTER_CLS, sx } from './filterUtils';
import { sheetStyles } from './sheetStyle';
import { SortOptions } from './SortOptions';
import { type ColumnFilterOptions, useColumnFilter } from './useColumnFilter';
import { useFilterConfirmText } from './useFilterConfirmText';

interface ColumnSheetProps<T> extends ColumnFilterOptions<T> {
  countFiltered: (changes: FiltersState) => number | undefined;
  getPopupContainer?: (triggerNode: HTMLElement) => HTMLElement;
  label: string;
  locale: TableLocale;
  onHide?: () => void;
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
  onHide,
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
  const confirmText = useFilterConfirmText(locale, countFiltered);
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

  const plain = !sorter && !filterable;
  const trigger = plain ? (
    <button
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-label={`${label}: ${t('table.columnOptions')}`}
      className={sx(sheetStyles.headerPlain, focusRing.info)}
      ref={triggerRef}
      type="button"
      onClick={openSheet}
    >
      {title}
    </button>
  ) : (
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

  const renderSort = () => (
    <>
      {filterable && <div className={sx(sheetStyles.sectionTitle)}>{locale.sortTitle}</div>}
      <SortOptions
        clearable={getNextSortOrder(sortDirections, sortDirections.at(-1)) === undefined}
        directions={sortDirections}
        label={locale.sortTitle}
        order={order}
        onSelect={(next) => {
          if (next !== (order ?? undefined)) onSort(next);
          // A filter draft may still be open below, so only a sort-only sheet closes itself.
          if (!filterable) filter.onOpenChange(false);
        }}
      />
    </>
  );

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
                {confirmText({ [columnKey]: filter.selectedKeys })}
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
        {open && onHide && !filter.searching && (
          <>
            {(sorter || filterable) && (
              <div className={sx(sheetStyles.sectionTitle)}>{t('table.column')}</div>
            )}
            <button
              className={sx(sheetStyles.option, focusRing.info)}
              type="button"
              onClick={() => {
                filter.onOpenChange(false);
                onHide();
              }}
            >
              <Icon className={sx(sheetStyles.optionIcon)} icon={EyeOff} size={18} />
              <span className={sx(sheetStyles.optionLabel)}>{t('table.hideColumn')}</span>
            </button>
          </>
        )}
      </MobileSheet>
    </>
  );
};

export default ColumnSheet;
