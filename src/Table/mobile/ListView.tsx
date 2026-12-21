'use client';

import clsx from 'clsx';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { type Key, type ReactNode, type Ref, type UIEventHandler, useMemo, useState } from 'react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import Skeleton from '@/Skeleton';
import { focusRing } from '@/styles/stylex/focusRing';

import type { RowModel } from '../engine/types';
import { renderColumnTitle } from '../pipeline/columnUtils';
import { useHeaderView, useSelectionView, useTableView } from '../render/context';
import { sx } from '../render/filterUtils';
import type { StickyConfig } from '../render/viewTypes';
import type { TableSize, TableVariant } from '../type';
import { ListRow } from './ListRow';
import { columnOf, resolveListSlots } from './listSlots';
import { RowDetails } from './RowDetails';
import { styles } from './style';

interface ListViewProps<T> {
  bodyRef: Ref<HTMLDivElement>;
  emptyNode: ReactNode;
  footer?: ReactNode;
  loadingRows?: number;
  onScroll?: UIEventHandler<HTMLDivElement>;
  onSelectingChange?: (selecting: boolean) => void;
  onSortOpen: () => void;
  renderListItem?: (record: T, index: number) => ReactNode;
  rows: readonly RowModel<T>[];
  scrollY?: number | string;
  selecting: boolean;
  showHeader: boolean;
  size: TableSize;
  sticky: StickyConfig;
  summary?: ReactNode;
  title?: ReactNode;
  variant: TableVariant;
}

const SKELETON_WIDTHS = ['62%', '48%', '70%', '55%', '66%'];

export const ListView = <T,>({
  bodyRef,
  emptyNode,
  footer,
  loadingRows = 0,
  onScroll,
  onSelectingChange,
  onSortOpen,
  renderListItem,
  rows,
  scrollY,
  selecting,
  showHeader,
  size,
  sticky,
  summary,
  title,
  variant,
}: ListViewProps<T>) => {
  const { t } = useTranslation(tableMessages);
  const { leafColumns, prefixCls } = useTableView<T>();
  const { applyFilters, filterStates, sortStates, titleProps } = useHeaderView<T>();
  const selection = useSelectionView<T>();
  const [swipedKey, setSwipedKey] = useState<Key | null>(null);
  const [detailKey, setDetailKey] = useState<Key | null>(null);

  const sorted = sortStates.filter(({ sortOrder }) => sortOrder);
  const sortedIds = sorted.map(({ key }) => key).join('\n');
  const slots = useMemo(
    () => resolveListSlots(leafColumns, new Set(sortedIds.split('\n'))),
    [leafColumns, sortedIds],
  );
  const detailRow = rows.find(({ key }) => key === detailKey);
  const headValue = slots.values[0];
  const headSort = sorted.find(({ key }) => key === headValue?.column.source.id);
  const activeFilters = filterStates.filter(({ filteredKeys }) => filteredKeys?.length);
  const titleOf = (leaf: (typeof leafColumns)[number]) =>
    renderColumnTitle(columnOf(leaf).title, titleProps);

  const startSelecting = (row: RowModel<T>) => {
    onSelectingChange?.(true);
    setSwipedKey(null);
    const event = new Event('longpress');
    if (selection.type === 'radio') selection.actions.selectRadio(row.key, event);
    else selection.actions.toggleCheckbox(row.key, false, event);
  };

  const renderEmpty = () => {
    if (loadingRows > 0)
      return Array.from({ length: loadingRows }, (_, index) => (
        <div className={sx(styles.row, styles.rowRuled)} key={index}>
          <div className={sx(styles.rowContent)} style={{ minHeight: 64 }}>
            <div className={sx(styles.skeletonLine)}>
              <Skeleton height={14} width={SKELETON_WIDTHS[index % SKELETON_WIDTHS.length]} />
              <Skeleton height={12} style={{ marginBlockStart: 10 }} width="40%" />
            </div>
          </div>
        </div>
      ));
    if (activeFilters.length > 0)
      return (
        <div className={sx(styles.empty)}>
          {t('table.listEmptyFiltered')}
          <Button
            onClick={() =>
              applyFilters(Object.fromEntries(activeFilters.map(({ key }) => [key, null])))
            }
          >
            {t('table.clearFilters')}
          </Button>
        </div>
      );
    return <div className={sx(styles.empty)}>{emptyNode}</div>;
  };

  const inner = Boolean(scrollY);
  const headTop = inner ? 0 : sticky.offsetHeader;
  return (
    <div
      className={clsx(sx(variant !== 'borderless' && styles.listFrame), `${prefixCls}-list`)}
      data-size={size}
    >
      {title !== undefined && <div className={sx(styles.footer)}>{title}</div>}
      <div
        ref={bodyRef}
        style={inner ? { maxHeight: scrollY, overflowY: 'auto' } : undefined}
        onScroll={onScroll}
      >
        {showHeader && !renderListItem && slots.title && (
          <div
            className={sx(styles.head, (inner || sticky.isSticky) && styles.headSticky)}
            style={inner || sticky.isSticky ? { top: headTop } : undefined}
          >
            <span>{titleOf(slots.title)}</span>
            {headValue &&
              (columnOf(headValue).sorter ? (
                <button
                  aria-haspopup="dialog"
                  className={sx(styles.headSort, focusRing.info)}
                  type="button"
                  onClick={onSortOpen}
                >
                  {titleOf(headValue)}
                  {headSort && (
                    <Icon icon={headSort.sortOrder === 'ascend' ? ArrowUp : ArrowDown} size={14} />
                  )}
                </button>
              ) : (
                <span>{titleOf(headValue)}</span>
              ))}
          </div>
        )}
        {rows.length > 0 ? (
          <div role="list">
            {rows.map((row) => (
              <ListRow<T>
                key={row.key}
                renderListItem={renderListItem}
                row={row}
                selecting={selecting}
                size={size}
                slots={slots}
                swiped={swipedKey === row.key && !selecting}
                onDetails={() => setDetailKey(row.key)}
                onLongPress={onSelectingChange && (() => startSelecting(row))}
                onSwipe={(open) => setSwipedKey(open ? row.key : null)}
                onTap={() => {
                  if (swipedKey === null) return false;
                  setSwipedKey(null);
                  return true;
                }}
              />
            ))}
          </div>
        ) : (
          renderEmpty()
        )}
      </div>
      {summary && <div className={sx(styles.summary)}>{summary}</div>}
      {footer !== undefined && <div className={sx(styles.footer)}>{footer}</div>}
      <RowDetails<T> row={detailRow} slots={slots} onClose={() => setDetailKey(null)} />
    </div>
  );
};
