import { useMemo, useState } from 'react';

import { useIsXs } from '@/hooks/useIsXs';

import type { TableProps } from '../type';
import type { useTableController } from '../useTableController';
import { columnOf } from './listSlots';

const hasSpan = (span: number | undefined) => span !== undefined && span !== 1;

export const useMobileView = <T>(
  controller: ReturnType<typeof useTableController<T>>,
  props: TableProps<T>,
) => {
  const { components, mobileView = 'table', rowSelection, virtual } = props;
  const { leafColumns, rows } = controller.model;
  const isXs = useIsXs(mobileView !== 'table');
  const [view, setView] = useState<'list' | 'table'>('list');
  const [sortOpen, setSortOpen] = useState(false);
  const [selecting, setSelecting] = useState(() => controller.selection.selectedKeySet.size > 0);

  const merged = useMemo(
    () =>
      isXs &&
      leafColumns.some((leaf) => {
        const { onCell } = columnOf(leaf);
        return (
          onCell &&
          rows.some(({ index, record }) => {
            const { colSpan, rowSpan } = onCell(record, index) ?? {};
            return hasSpan(colSpan) || hasSpan(rowSpan);
          })
        );
      }),
    [isXs, leafColumns, rows],
  );

  const active = isXs && !virtual && !components && !merged;
  const list = active && (mobileView === 'list' || view === 'list');
  return {
    active,
    list,
    selecting: list && Boolean(rowSelection) && selecting,
    setSelecting,
    setSortOpen,
    setView,
    sortOpen,
    switchable: mobileView === 'auto',
  };
};

export type MobileView = ReturnType<typeof useMobileView>;
