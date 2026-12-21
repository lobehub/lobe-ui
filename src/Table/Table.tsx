'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import { Inbox } from 'lucide-react';
import {
  type CSSProperties,
  isValidElement,
  memo,
  type ReactNode,
  type Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import Block from '@/Block';
import Empty from '@/Empty';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Spin from '@/Spin';
import { useSkin } from '@/styles/skin';

import { TableElement, TableRoot } from './atoms';
import Column from './Column';
import ColumnGroup from './ColumnGroup';
import { PREFIX_CLS } from './constants';
import { getStickyOffsets } from './engine/fixed';
import type { TableInternalProps } from './internal';
import { ListPager } from './mobile/ListPager';
import { ListToolbar } from './mobile/ListToolbar';
import { ListView } from './mobile/ListView';
import { useMobileView } from './mobile/useMobileView';
import { EXPAND_COLUMN } from './pipeline/columnUtils';
import { searchRows } from './pipeline/searchRows';
import {
  SELECTION_ALL,
  SELECTION_COLUMN,
  SELECTION_INVERT,
  SELECTION_NONE,
} from './pipeline/selectionUtils';
import { CompactPager } from './render/CompactPager';
import { HeaderContext, SelectionContext, TableViewContext } from './render/context';
import FixedFrost from './render/FixedFrost';
import TableLoadingSkeleton from './render/LoadingSkeleton';
import { renderPaginationBars } from './render/PaginationBar';
import { SummaryFooter, SummaryProvider, TableSummary } from './render/Summary';
import { toTableRef } from './render/tableHelpers';
import TableView from './render/TableView';
import { TableTitleBar } from './render/TitleBar';
import { useViewContexts } from './render/useViewContexts';
import { useStableSemantic } from './semantic';
import { TableStoreProvider } from './store/hooks';
import { chromeStyles, styles } from './style';
import type { TableProps, TableRef } from './type';
import { useTableController } from './useTableController';

const EMPTY_ROWS: any[] = [];

const TableInner = <T,>(rawProps: TableInternalProps<T>) => {
  const [skinned, skin] = useSkin('table', rawProps);
  const [query, setQuery] = useState('');
  const sourceRows = (skinned.dataSource ?? EMPTY_ROWS) as T[];
  const search = skinned.searchable ? query.trim().toLowerCase() : '';
  const matchedRows = useMemo(
    () => (search ? searchRows(sourceRows, search) : undefined),
    [search, sourceRows],
  );
  const props = (
    matchedRows ? { ...skinned, dataSource: matchedRows } : skinned
  ) as TableInternalProps<T>;
  const {
    className,
    classNames,
    emptyIcon = Inbox,
    footer,
    internalRef,
    loading = false,
    onScroll,
    pagination,
    paginationVariant = 'default',
    ref,
    rootClassName,
    rowHoverable = true,
    rowSelection,
    scroll,
    searchable = false,
    showHeader = true,
    size = 'middle',
    style,
    styles: customStyles,
    title,
    titleBar = false,
    variant = 'borderless',
    virtual,
  } = props;

  const controller = useTableController(props);
  const { model, rows, state } = controller;
  const { t } = useTranslation(tableMessages);
  const { classNames: semanticClassNames, styles: semanticStyles } = useStableSemantic(
    classNames,
    customStyles,
    props,
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const { measureRef } = controller;
  const setRootRef = useCallback(
    (element: HTMLDivElement | null) => {
      rootRef.current = element;
      return measureRef(element);
    },
    [measureRef],
  );
  useImperativeHandle(
    ref as Ref<TableRef>,
    () => toTableRef(rootRef.current!, controller.scrollTo),
    [controller.scrollTo],
  );
  useImperativeHandle(
    internalRef,
    () => ({ clearSelection: controller.selection.actions.clear, store: controller.store }),
    [controller.selection.actions.clear, controller.store],
  );

  const { headerValue, selectionValue, viewValue } = useViewContexts<T>({
    controller,
    props,
    semanticClassNames,
    semanticStyles,
  });
  const leafColumns = model.leafColumns;
  const mobile = useMobileView(controller, props);

  const {
    spinning: isLoading = true,
    tip,
    variant: spinVariant = 'network',
    ...spinRest
  } = typeof loading === 'object' ? loading : { spinning: loading };

  const customEmpty = props.locale?.emptyText;
  const emptyText = t(search ? 'table.noMatch' : 'table.emptyText');
  const emptyNode = isLoading ? (
    <TableLoadingSkeleton
      columns={controller.columns}
      expandColumn={Boolean(controller.expandType)}
      rows={pagination === false ? 5 : Math.min(5, state.page.pageSize)}
      screens={controller.screens}
      selectionColumn={Boolean(rowSelection)}
      size={size}
    />
  ) : customEmpty === undefined && emptyIcon === null ? (
    <div {...stylex.props(chromeStyles.empty, skin.empty)}>{emptyText}</div>
  ) : customEmpty === undefined ? (
    <Empty description={emptyText} icon={emptyIcon} imageSize={40} />
  ) : typeof customEmpty === 'function' ? (
    customEmpty()
  ) : (
    customEmpty
  );

  const { stickyConfig, summaryNode } = controller;
  const summaryFixed =
    isValidElement<{ fixed?: boolean | 'top' | 'bottom' }>(summaryNode) &&
    summaryNode.type === TableSummary
      ? summaryNode.props.fixed
      : undefined;
  const fixFooter =
    controller.fixHeader || stickyConfig.isSticky || virtual
      ? virtual && summaryNode
        ? (summaryFixed ?? 'bottom')
        : (summaryFixed ?? false)
      : false;

  const hasFixedColumn = leafColumns.some((leaf) => leaf.fixed);

  const offsets = useMemo(
    () => getStickyOffsets(controller.columnWidths, leafColumns),
    [controller.columnWidths, leafColumns],
  );

  const pager = mobile.active
    ? {
        bottom: state.config && (
          <ListPager
            config={state.config}
            framed={!mobile.list || variant !== 'borderless'}
            page={state.page}
            total={state.total}
            onChange={state.onPaginationChange}
          />
        ),
        top: null,
      }
    : paginationVariant === 'compact'
      ? {
          bottom:
            state.config && sourceRows.length > state.page.pageSize ? (
              <CompactPager
                nextLabel={t('table.nextPage')}
                ofLabel={t('table.of')}
                pageIndex={state.page.pageIndex}
                pageSize={state.page.pageSize}
                prevLabel={t('table.prevPage')}
                skin={skin}
                total={state.total}
                onChange={(pageIndex) =>
                  state.onPaginationChange({ pageIndex, pageSize: state.page.pageSize })
                }
              />
            ) : null,
          top: null,
        }
      : state.config
        ? renderPaginationBars({
            classNames: semanticClassNames.pagination,
            config: state.config,
            onChange: state.onPaginationChange,
            page: state.page,
            size: props.size,
            styles: semanticStyles.pagination,
            total: state.total,
          })
        : { bottom: null, top: null };

  // The loading mask is a sibling of the table, so it needs the column count here to stack
  // above fixed cells (z-index up to 2 × columns).
  const listSummary = mobile.list && summaryNode && (
    <SummaryProvider value={{ leaves: leafColumns, offsets }}>
      <TableRoot size={size}>
        <TableElement style={{ minWidth: '100%' }}>
          <SummaryFooter>{summaryNode}</SummaryFooter>
        </TableElement>
      </TableRoot>
    </SummaryProvider>
  );
  const titleBarVisible = searchable || (titleBar && Boolean(title));
  const tableSkin = stylex.props(skin.table);

  // A widened table must not hold a content-sized parent open: the parent would measure as wide
  // enough, drop the widening, and flip back. The zero-minimum track lets it shrink and grow.
  const frameStyle: CSSProperties | undefined = controller.narrow
    ? { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }
    : undefined;

  const rootStyle = {
    '--columns-count': leafColumns.length,
    ...semanticStyles.root,
    ...style,
  } as CSSProperties;

  return (
    <TableStoreProvider value={controller.store}>
      <TableViewContext value={viewValue}>
        <SelectionContext value={selectionValue}>
          <HeaderContext value={headerValue}>
            <div
              ref={setRootRef}
              style={rootStyle}
              className={clsx(
                stylex.props(styles.root, skin.root).className,
                `${PREFIX_CLS}-wrapper`,
                rootClassName,
                className,
                semanticClassNames.root,
              )}
            >
              {pager.top}
              {titleBarVisible && (
                <TableTitleBar
                  count={sourceRows.length}
                  query={query}
                  rowsLabel={t('table.rows')}
                  searchLabel={t('table.searchRows')}
                  searchable={searchable}
                  skin={skin}
                  title={title?.(rows)}
                  onSearch={(next) => {
                    setQuery(next);
                    state.onPaginationChange({ pageIndex: 0, pageSize: state.page.pageSize });
                  }}
                />
              )}
              {mobile.active && (
                <ListToolbar
                  framed={!mobile.list || variant !== 'borderless'}
                  mobile={mobile}
                  selectable={Boolean(rowSelection)}
                />
              )}
              <div
                data-table-wrapper=""
                style={frameStyle}
                className={
                  stylex.props(
                    styles.spinContainer,
                    titleBarVisible && chromeStyles.frameRuled,
                    mobile.active &&
                      !mobile.list &&
                      !controller.horizonScroll &&
                      !stickyConfig.isSticky &&
                      styles.scrollFrame,
                    skin.frame,
                  ).className
                }
              >
                {mobile.list ? (
                  <ListView<T>
                    bodyRef={controller.bodyRef}
                    emptyNode={emptyNode}
                    footer={footer ? footer(rows) : undefined}
                    loadingRows={isLoading ? Math.min(5, state.page.pageSize) : 0}
                    renderListItem={props.renderListItem}
                    rows={model.rows}
                    scrollY={scroll?.y}
                    selecting={mobile.selecting}
                    showHeader={showHeader}
                    size={size}
                    sticky={stickyConfig}
                    summary={listSummary}
                    title={title && !titleBarVisible ? title(rows) : undefined}
                    variant={variant}
                    onScroll={onScroll}
                    onSelectingChange={rowSelection && mobile.setSelecting}
                    onSortOpen={() => mobile.setSortOpen(true)}
                  />
                ) : (
                  <TableView<T>
                    bodyRef={controller.bodyRef}
                    className={tableSkin.className}
                    colWidths={controller.columnWidths}
                    emptyNode={emptyNode}
                    fixFooter={fixFooter}
                    fixHeader={controller.fixHeader}
                    footer={footer ? footer(rows) : undefined}
                    grouped={controller.grouped}
                    headerRows={model.headerRows}
                    hoverable={rowHoverable}
                    offsets={offsets}
                    rows={model.rows}
                    scrollX={controller.scrollX}
                    scrollY={scroll?.y}
                    showHeader={showHeader}
                    size={size}
                    sticky={stickyConfig}
                    style={tableSkin.style}
                    summaryNode={summaryNode}
                    tableLayout={controller.tableLayout}
                    title={title && !titleBarVisible ? title(rows) : undefined}
                    variant={variant}
                    virtual={controller.virtualInput}
                    virtualScrollRef={controller.virtualScrollRef}
                    onColumnResize={controller.onColumnResize}
                    onScroll={onScroll}
                  />
                )}
                {isLoading && (
                  <div {...stylex.props(styles.loading)} data-table-loading="">
                    <Block
                      align={'center'}
                      data-table-loading-indicator=""
                      gap={8}
                      padding={12}
                      variant={'outlined'}
                    >
                      <Spin {...spinRest} variant={spinVariant} />
                      {tip as ReactNode}
                    </Block>
                  </div>
                )}
                {hasFixedColumn && !mobile.list && <FixedFrost rootRef={rootRef} />}
              </div>
              {pager.bottom}
            </div>
          </HeaderContext>
        </SelectionContext>
      </TableViewContext>
    </TableStoreProvider>
  );
};

type TableComponent = (<T>(props: TableProps<T>) => ReactNode) & {
  Column: typeof Column;
  ColumnGroup: typeof ColumnGroup;
  displayName?: string;
  EXPAND_COLUMN: typeof EXPAND_COLUMN;
  SELECTION_ALL: typeof SELECTION_ALL;
  SELECTION_COLUMN: typeof SELECTION_COLUMN;
  SELECTION_INVERT: typeof SELECTION_INVERT;
  SELECTION_NONE: typeof SELECTION_NONE;
  Summary: typeof TableSummary;
};

const Table = memo(TableInner) as unknown as TableComponent;

Table.displayName = 'Table';
Table.Column = Column;
Table.ColumnGroup = ColumnGroup;
Table.EXPAND_COLUMN = EXPAND_COLUMN;
Table.SELECTION_COLUMN = SELECTION_COLUMN;
Table.SELECTION_ALL = SELECTION_ALL;
Table.SELECTION_INVERT = SELECTION_INVERT;
Table.SELECTION_NONE = SELECTION_NONE;
Table.Summary = TableSummary;

export { TableInner };

export default Table;
