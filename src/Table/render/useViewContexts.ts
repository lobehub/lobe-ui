import { type CSSProperties, useMemo } from 'react';

import { useEventCallback } from '@/hooks/useEventCallback';

import { PREFIX_CLS } from '../constants';
import type { TableInternalProps } from '../internal';
import { DEFAULT_SORT_DIRECTIONS } from '../pipeline/useSorter';
import type { NormalizedSemantic } from '../semantic';
import type { TableSorterTooltipProps } from '../type';
import type { useTableController } from '../useTableController';
import type { HeaderView, SelectionView, TableComponentSet, TableViewValue } from './context';

const DEFAULT_SORTER_TOOLTIP: TableSorterTooltipProps = { target: 'full-header' };

interface ViewContextsOptions<T> {
  controller: ReturnType<typeof useTableController<T>>;
  props: TableInternalProps<T>;
  semanticClassNames: NormalizedSemantic<string>;
  semanticStyles: NormalizedSemantic<CSSProperties>;
}

export const useViewContexts = <T>({
  controller,
  props,
  semanticClassNames,
  semanticStyles,
}: ViewContextsOptions<T>) => {
  const {
    components,
    expandable,
    hideableColumns,
    onHideColumn,
    getPopupContainer,
    onHeaderRow,
    onRow,
    rowClassName,
    rowHoverable = true,
    rowSelection,
    showSorterTooltip = DEFAULT_SORTER_TOOLTIP,
    sortDirections = DEFAULT_SORT_DIRECTIONS,
    virtual,
  } = props;
  const { model, selection, state, tableLocale } = controller;
  const { expandedRowClassName, expandedRowRender, expandRowByClick, forceRender, rowExpandable } =
    expandable ?? {};
  const {
    columnTitle,
    getTitleCheckboxProps,
    hideSelectAll,
    renderCell,
    type: selectionType = 'checkbox',
  } = rowSelection ?? {};
  const leafColumns = model.leafColumns;

  const componentSet = useMemo((): TableComponentSet => {
    const fallback = virtual ? 'div' : undefined;
    return {
      bodyCell: components?.body?.cell ?? fallback,
      bodyRow: components?.body?.row ?? fallback,
      bodyWrapper: components?.body?.wrapper,
      headerCell: components?.header?.cell,
      headerRow: components?.header?.row,
      headerTable: components?.header?.table,
      headerWrapper: components?.header?.wrapper,
      table: components?.table,
    };
  }, [components, virtual]);

  const toggleExpand = useEventCallback((record: T) => controller.toggleExpand(record));
  const fixColumn = controller.horizonScroll && leafColumns.some((leaf) => leaf.fixed);

  const viewValue = useMemo(
    (): TableViewValue<T> => ({
      components: componentSet,
      expand: {
        expandedRowClassName,
        expandedRowRender,
        expandIcon: controller.expandIcon,
        expandRowByClick,
        forceRender,
        indentSize: controller.indentSize,
        nestIconColumnIndex: controller.nestIconColumnIndex,
        rowExpandable,
        toggle: toggleExpand,
        type: controller.expandType,
      },
      fixColumn,
      getRowKey: controller.getRowKey,
      horizonScroll: controller.horizonScroll,
      leafColumns,
      onRow,
      prefixCls: PREFIX_CLS,
      rowClassName,
      rowHoverable,
      semanticClassNames,
      semanticStyles,
      virtualWidths: controller.virtualWidths,
    }),
    [
      componentSet,
      expandedRowClassName,
      expandedRowRender,
      expandRowByClick,
      forceRender,
      rowExpandable,
      controller.expandIcon,
      controller.indentSize,
      controller.nestIconColumnIndex,
      toggleExpand,
      controller.expandType,
      fixColumn,
      controller.getRowKey,
      controller.horizonScroll,
      leafColumns,
      onRow,
      rowClassName,
      rowHoverable,
      semanticClassNames,
      semanticStyles,
      controller.virtualWidths,
    ],
  );

  const selectionValue = useMemo(
    (): SelectionView<T> => ({
      actions: selection.actions,
      checkboxPropsMap: selection.checkboxPropsMap,
      expandType: controller.expandType,
      getRowKey: controller.getRowKey,
      getTitleCheckboxProps,
      hideSelectAll,
      locale: tableLocale,
      renderCell,
      selections: selection.mergedSelections,
      title: columnTitle,
      type: selectionType,
    }),
    [
      selection.actions,
      selection.checkboxPropsMap,
      selection.mergedSelections,
      controller.expandType,
      controller.getRowKey,
      getTitleCheckboxProps,
      hideSelectAll,
      renderCell,
      columnTitle,
      selectionType,
      tableLocale,
    ],
  );

  const triggerSort = useEventCallback(state.triggerSort);
  const triggerFilter = useEventCallback(state.triggerFilter);
  const applyFilters = useEventCallback(state.applyFilters);
  const clearSort = useEventCallback(state.clearSort);
  const countFiltered = useEventCallback(state.countFiltered);
  const headerValue = useMemo(
    (): HeaderView<T> => ({
      applyFilters,
      clearSort,
      countFiltered,
      filterStates: state.filterStates,
      hideableColumns,
      onHideColumn,
      getPopupContainer,
      locale: tableLocale,
      onHeaderRow,
      showSorterTooltip,
      sortDirections,
      sortStates: state.sortStates,
      titleProps: state.titleProps,
      triggerFilter,
      triggerSort,
    }),
    [
      applyFilters,
      clearSort,
      countFiltered,
      state.filterStates,
      hideableColumns,
      onHideColumn,
      getPopupContainer,
      tableLocale,
      onHeaderRow,
      showSorterTooltip,
      sortDirections,
      state.sortStates,
      state.titleProps,
      triggerFilter,
      triggerSort,
    ],
  );

  return { headerValue, selectionValue, viewValue };
};
