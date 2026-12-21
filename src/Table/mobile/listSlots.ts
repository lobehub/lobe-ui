import type { ReactNode } from 'react';

import type { LeafColumnModel } from '../engine/types';
import { getCellValue } from '../pipeline/columnUtils';
import type { ColumnSource } from '../pipeline/normalizeColumns';
import { isRenderedCell } from '../render/CellShell';
import type { TableColumnType } from '../type';

export type ListLeaf<T> = LeafColumnModel<ColumnSource<T>>;

export interface ListSlots<T> {
  actions?: ListLeaf<T>;
  details: ListLeaf<T>[];
  metas: ListLeaf<T>[];
  title?: ListLeaf<T>;
  values: ListLeaf<T>[];
}

const MAX_METAS = 3;
const MAX_FALLBACK_METAS = 2;
const MAX_VALUES = 2;

export const columnOf = <T>(leaf: ListLeaf<T>) => leaf.column.source.column as TableColumnType<T>;

export const isFilterableColumn = (column: TableColumnType<any>) =>
  Boolean(column.filters || column.filterDropdown);

const looksLikeActions = (column: TableColumnType<any>) =>
  column.listSlot === undefined &&
  column.dataIndex === undefined &&
  Boolean(column.render) &&
  !column.sorter &&
  !isFilterableColumn(column);

const isEndAligned = ({ align }: TableColumnType<any>) => align === 'right' || align === 'end';

export const resolveListSlots = <T>(
  leafColumns: readonly ListLeaf<T>[],
  sortedKeys: ReadonlySet<string>,
): ListSlots<T> => {
  const leaves = leafColumns.filter(({ column }) => column.source.kind === 'data');
  const slotted = (slot: TableColumnType<T>['listSlot']) =>
    leaves.filter((leaf) => columnOf(leaf).listSlot === slot);
  const free = slotted(undefined);

  const title =
    slotted('title')[0] ?? free.find((leaf) => !looksLikeActions(columnOf(leaf))) ?? leaves[0];
  const actions =
    slotted('actions')[0] ??
    free.findLast((leaf) => leaf !== title && looksLikeActions(columnOf(leaf)));

  const used = new Set<ListLeaf<T> | undefined>([title, actions]);
  const unused = (list: ListLeaf<T>[]) => list.filter((leaf) => !used.has(leaf));

  const explicitValues = slotted('value');
  const values = [
    ...new Set(
      unused([
        ...leaves.filter((leaf) => sortedKeys.has(leaf.column.source.id)),
        ...(explicitValues.length > 0
          ? explicitValues
          : free.filter((leaf) => isEndAligned(columnOf(leaf)))),
      ]),
    ),
  ].slice(0, MAX_VALUES);
  values.forEach((leaf) => used.add(leaf));

  const explicitMetas = slotted('meta');
  const filterable = free.filter((leaf) => isFilterableColumn(columnOf(leaf)));
  const metas =
    explicitMetas.length > 0
      ? unused(explicitMetas).slice(0, MAX_METAS)
      : filterable.length > 0
        ? unused(filterable).slice(0, MAX_METAS)
        : unused(free).slice(0, MAX_FALLBACK_METAS);

  return {
    actions,
    details: leaves.filter((leaf) => leaf !== title && leaf !== actions),
    metas,
    title,
    values,
  };
};

export const renderLeaf = <T>(leaf: ListLeaf<T>, record: T, renderIndex: number): ReactNode => {
  const column = columnOf(leaf);
  const value = getCellValue(record, column);
  if (!column.render) return value as ReactNode;
  const rendered = column.render(value, record, renderIndex);
  return isRenderedCell(rendered) ? rendered.children : (rendered as ReactNode);
};
