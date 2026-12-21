'use client';

import { ArrowDown, ArrowUp, ArrowUpDown, RotateCcw } from 'lucide-react';

import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import MobileSheet from '@/internal/MobileSheet';
import { focusRing } from '@/styles/stylex/focusRing';

import { renderColumnTitle } from '../pipeline/columnUtils';
import { getMultiplePriority } from '../pipeline/useSorter';
import { useHeaderView, useTableView } from '../render/context';
import { sx } from '../render/filterUtils';
import { sheetStyles } from '../render/sheetStyle';
import { SortOptions } from '../render/SortOptions';
import { columnOf } from './listSlots';
import { styles } from './style';

interface SortEntryProps {
  onOpenChange: (open: boolean) => void;
  open: boolean;
}

export const SortEntry = <T,>({ onOpenChange, open }: SortEntryProps) => {
  const { t } = useTranslation(tableMessages);
  const { leafColumns } = useTableView<T>();
  const { clearSort, locale, sortDirections, sortStates, titleProps, triggerSort } =
    useHeaderView<T>();

  const sortable = leafColumns.filter((leaf) => columnOf(leaf).sorter);
  if (sortable.length === 0) return null;

  const active = sortStates.filter(({ sortOrder }) => sortOrder);
  const first = active[0];

  const renderColumn = (leaf: (typeof sortable)[number]) => {
    const column = columnOf(leaf);
    const { id } = leaf.column.source;
    const order = active.find(({ key }) => key === id)?.sortOrder;
    const multiplePriority = getMultiplePriority(column);
    const title = renderColumnTitle(column.title, titleProps);
    return (
      <div key={leaf.key}>
        <div className={sx(sheetStyles.sectionTitle)}>{title}</div>
        <SortOptions
          directions={column.sortDirections ?? sortDirections}
          label={typeof title === 'string' ? title : id}
          order={order}
          onSelect={(next) => {
            const multiple = multiplePriority !== false;
            if (next !== order || multiple) {
              triggerSort({
                column,
                key: id,
                multiplePriority,
                sortOrder: next === order ? undefined : next,
              });
            }
            if (!multiple) onOpenChange(false);
          }}
        />
      </div>
    );
  };

  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={first ? locale.sortTitle : undefined}
        type="button"
        className={sx(
          styles.chip,
          styles.chipShrink,
          Boolean(first) && styles.chipActive,
          focusRing.info,
        )}
        onClick={() => onOpenChange(true)}
      >
        <Icon
          icon={first ? (first.sortOrder === 'ascend' ? ArrowUp : ArrowDown) : ArrowUpDown}
          size={14}
        />
        <span className={sx(styles.chipLabel)}>
          {first ? renderColumnTitle(first.column.title, titleProps) : locale.sortTitle}
        </span>
        {active.length > 1 && ` +${active.length - 1}`}
      </button>
      <MobileSheet open={open} title={locale.sortTitle} onClose={() => onOpenChange(false)}>
        {open && (
          <>
            {sortable.map(renderColumn)}
            {first && (
              <button
                className={sx(sheetStyles.option, focusRing.info)}
                type="button"
                onClick={() => {
                  clearSort();
                  onOpenChange(false);
                }}
              >
                <Icon className={sx(sheetStyles.optionIcon)} icon={RotateCcw} size={18} />
                <span className={sx(sheetStyles.optionLabel)}>{t('table.sortDefault')}</span>
              </button>
            )}
          </>
        )}
      </MobileSheet>
    </>
  );
};
