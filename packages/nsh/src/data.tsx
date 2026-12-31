import {
  colorScheme,
  type ComponentHostProps,
  computed,
  effect,
  type JSX,
  signal,
  split,
  windowSize,
} from 'nsh';
import {
  Button as BaseButton,
  DataTable,
  type DataTableColumn,
  type DataTableSort,
  Sheet,
  Tree as BaseTree,
  type TreeItem,
  type TreeRef,
} from 'nsh/base';

import { ActionIcon } from './Button';
import { Icon } from './Icon';
import { label } from './labels';
import { Flexbox, Text } from './layout';
import {
  ArrowDown,
  ArrowDownFromLine,
  ArrowUp,
  ArrowUpDown,
  ArrowUpToLine,
  Check,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  X,
} from './lucide';
import { Pagination, type PaginationProps } from './navigation';
import {
  backgroundClass,
  controllable,
  type ControlSize,
  focusRing,
  getToken,
  metrics,
  partFocus,
  textFace,
  transition,
  typography,
} from './theme';

export interface TableColumn<T> {
  align?: 'left' | 'center' | 'right';
  dataIndex: Extract<keyof T, string>;
  hidden?: boolean;
  render?: (value: T[keyof T], record: T, index: number) => JSX.Element;
  sorter?: (a: T, b: T) => number;
  title: string;
  width?: number;
}
export interface TableProps<T> extends Omit<ComponentHostProps, 'ref' | 'onContextMenu'> {
  columns: TableColumn<T>[];
  dataSource: T[];
  loading?: boolean;
  pagination?: false | Omit<PaginationProps, 'total'>;
  size?: ControlSize;
  variant?: 'filled' | 'outlined' | 'borderless';
}

const sortOptions = [
  { direction: 'ascending', icon: ArrowUp, text: 'ascending' },
  { direction: 'descending', icon: ArrowDown, text: 'descending' },
  { direction: null, icon: RotateCcw, text: 'defaultOrder' },
] as const;

function SortSheet(props: {
  column?: { key: string; title: string };
  order: DataTableSort | null;
  onClose: () => void;
  onChange: (order: DataTableSort | null) => void;
}) {
  const current = () =>
    props.order?.key === props.column?.key ? (props.order?.direction ?? null) : null;
  return (
    <Sheet
      closeOnBackdropPress
      closeOnEscape
      closeOnSwipe
      accessibilityLabel={props.column?.title}
      backdropStyle={{ backgroundColor: getToken().mask }}
      open={!!props.column}
      side="bottom"
      popupStyle={{
        boxShadow:
          '0 -6px 16px rgba(0,0,0,0.08), 0 -3px 6px -4px rgba(0,0,0,0.12), 0 -9px 28px 8px rgba(0,0,0,0.05)',
        backgroundColor: getToken().container,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
        paddingBottom: 8,
        borderTopWidth: 1,
        borderColor: getToken().fillBorder,
      }}
      onOpenChange={(event) => {
        if (!event.open) props.onClose();
      }}
    >
      <Flexbox align="center" paddingBlock={6}>
        <Flexbox
          height={4}
          style={{ borderRadius: 2, backgroundColor: getToken().fill }}
          width={36}
        />
      </Flexbox>
      <Flexbox
        horizontal
        align="center"
        height={41}
        justify="space-between"
        paddingInline={16}
        style={{ paddingBottom: 8, borderBottomWidth: 1, borderColor: getToken().fillSecondary }}
      >
        <Text fontSize={17} weight={600}>
          {props.column?.title}
        </Text>
        <ActionIcon icon={X} size={16} title={label('close')} onClick={props.onClose} />
      </Flexbox>
      <Flexbox accessibilityLabel={props.column?.title} role="radiogroup">
        <Each of={sortOptions}>
          {(choice) => (
            <BaseButton
              accessibilityLabel={label(choice().text)}
              accessibilityState={{ checked: current() === choice().direction }}
              activeStyle={{ backgroundColor: getToken().fillTertiary }}
              focusVisibleStyle={focusRing()}
              role="radio"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                height: 48,
                gap: 12,
                paddingHorizontal: 16,
              }}
              onPress={() => {
                const direction = choice().direction;
                if (props.column)
                  props.onChange(direction ? { key: props.column.key, direction } : null);
                props.onClose();
              }}
            >
              <Icon color={getToken().secondary} icon={choice().icon} size={18} />
              <Text fontSize={15} style={{ flex: 1 }}>
                {label(choice().text)}
              </Text>
              {current() === choice().direction && <Icon icon={Check} size={18} />}
            </BaseButton>
          )}
        </Each>
      </Flexbox>
    </Sheet>
  );
}

export function Table<T extends object>(props: TableProps<T>) {
  const [p, rest] = split(props, [
    'columns',
    'dataSource',
    'pagination',
    'loading',
    'size',
    'style',
    'variant',
  ]);
  const sort = signal<DataTableSort | null>(null);
  const compact = () => windowSize().width < 576;
  const sheet = signal<{ key: string; title: string } | undefined>(undefined);
  const config = () => p.pagination || {};
  const page = signal(config().defaultCurrent ?? 1);
  const pageSize = signal(config().defaultPageSize ?? 10);
  const limit = () => Math.max(1, config().pageSize ?? pageSize());
  const current = () =>
    Math.max(1, Math.min(config().current ?? page(), Math.ceil(p.dataSource.length / limit())));
  const sorted = computed(() => {
    const order = sort();
    const compare = p.columns.find((c) => c.dataIndex === order?.key)?.sorter;
    if (!compare || !order) return p.dataSource;
    const direction = order.direction === 'descending' ? -1 : 1;
    return [...p.dataSource].sort((a, b) => direction * compare(a, b));
  });
  const rows = computed(() =>
    p.pagination === false
      ? sorted()
      : sorted().slice((current() - 1) * limit(), current() * limit()),
  );
  const columns = () =>
    p.columns.map((column): DataTableColumn => ({
      key: column.dataIndex,
      title: column.title,
      hidden: column.hidden,
      width: column.width,
      grow: column.width == null ? 1 : 0,
      sortable: !!column.sorter,
      cellClass:
        sort()?.key === column.dataIndex ? backgroundClass(getToken().fillQuaternary) : undefined,
      align: column.align === 'right' ? 'end' : column.align === 'center' ? 'center' : 'start',
      renderCell: column.render
        ? (cell) => {
            const row = rows()[cell.row];
            return row ? column.render?.(row[column.dataIndex], row, cell.row) : null;
          }
        : undefined,
    }));
  // NSH sends presses on the title and its sort indicator separately.
  const sortBy = (index: number) => {
    const column = p.columns[index];
    if (!column?.sorter) return;
    const key = column.dataIndex;
    if (compact()) {
      sheet.set({ key, title: column.title });
      return;
    }
    const current = sort();
    if (current?.key !== key) sort.set({ key, direction: 'ascending' });
    else if (current.direction === 'descending') sort.set(null);
    else sort.set({ key, direction: 'descending' });
  };
  const height = () => (p.size === 'small' ? 36 : p.size === 'large' ? 56 : 47);
  const headerHeight = () => height() + (compact() ? 2 : -1);
  return (
    <Flexbox>
      <DataTable
        {...rest}
        columnSelectable={false}
        columns={columns()}
        data={rows()}
        fontSize={p.size === 'small' ? 12 : 14}
        headerHeight={headerHeight()}
        loading={p.loading}
        rowHeight={height()}
        rowSelectable={false}
        sort={sort()}
        renderHeaderCell={(cell) => (
          <Flexbox
            horizontal
            align="center"
            gap={compact() ? 6 : 4}
            height="100%"
            style={{ paddingBottom: 1 }}
            justify={
              p.columns[cell.column]?.align === 'right'
                ? 'flex-end'
                : p.columns[cell.column]?.align === 'center'
                  ? 'center'
                  : 'flex-start'
            }
          >
            <Text color={getToken().secondary} fontSize={p.size === 'small' ? 12 : 13} weight={500}>
              {cell.title}
            </Text>
            {p.columns[cell.column]?.sorter && (
              <Flexbox align="center" height={24} justify="center" width={24}>
                <Icon
                  color={cell.sort ? getToken().primary : getToken().muted}
                  size="small"
                  icon={
                    compact()
                      ? cell.sort === 'ascending'
                        ? ArrowUp
                        : cell.sort === 'descending'
                          ? ArrowDown
                          : ChevronDown
                      : cell.sort === 'ascending'
                        ? ArrowUpToLine
                        : cell.sort === 'descending'
                          ? ArrowDownFromLine
                          : ArrowUpDown
                  }
                />
              </Flexbox>
            )}
          </Flexbox>
        )}
        style={[
          {
            height: height() * Math.min(rows().length || 1, 10) + headerHeight() + 1,
            borderRadius: getToken().radiusLG,
            // A transparent table lets the outline's shadow show through all its rows.
            backgroundColor:
              p.variant === 'outlined'
                ? colorScheme() === 'dark'
                  ? getToken().fillQuaternary
                  : getToken().container
                : undefined,
            boxShadow: p.variant === 'outlined' ? '0 1px 2px #0000000a' : undefined,
            borderColor: getToken().fillBorder,
            borderWidth: p.variant === 'outlined' ? 1 : 0,
            overflow: 'hidden',
          },
          p.style,
        ]}
        styles={{
          root: { ...typography, color: getToken().text },
          header: {
            borderBottomWidth: 1,
            borderColor: getToken().fillBorder,
            backgroundColor: p.variant !== 'borderless' ? getToken().fillQuaternary : 'transparent',
          },
          // Keep the native sort target and keyboard semantics over the Lucide glyph.
          sortIndicator: { position: 'absolute', right: 0, width: 24, height: 24 },
          sortAscending: { opacity: 0 },
          sortDescending: { opacity: 0 },
          headerCellSorted: { backgroundColor: 'transparent' },
          headerCell: {
            fontSize: p.size === 'small' ? 12 : 13,
            color: getToken().secondary,
            paddingHorizontal: 16,
            fontWeight: 500,
          },
          cell: {
            ...textFace(p.size === 'small' ? 12 : 14),
            fontVariant: 'tabular-nums',
            paddingHorizontal: 16,
            color: getToken().text,
          },
          row: { borderBottomWidth: 1, borderColor: getToken().fillBorder },
          rowHover: { backgroundColor: getToken().fillTertiary },
        }}
        onColumnPress={(e) => sortBy(e.column)}
        onSortChange={(e) => {
          if (!compact()) sort.set(e.sort);
          else
            sortBy(
              p.columns.findIndex((column) => column.dataIndex === (e.sort?.key ?? sort()?.key)),
            );
        }}
      />
      <SortSheet
        column={sheet()}
        order={sort()}
        onChange={sort.set}
        onClose={() => sheet.set(undefined)}
      />
      {p.pagination !== false && (
        <Flexbox align="flex-end" paddingBlock={16}>
          <Pagination
            {...config()}
            current={current()}
            pageSize={limit()}
            total={p.dataSource.length}
            onChange={(next, size) => {
              page.set(next);
              pageSize.set(size);
              config().onChange?.(next, size);
            }}
          />
        </Flexbox>
      )}
    </Flexbox>
  );
}

export interface TreeDataNode {
  children?: TreeDataNode[];
  disabled?: boolean;
  key: string;
  title: string;
}
export interface TreeProps extends Omit<ComponentHostProps, 'ref'> {
  defaultExpandedKeys?: string[];
  defaultSelectedKeys?: string[];
  disabled?: boolean;
  expandedKeys?: string[];
  indent?: number;
  onExpand?: (keys: string[], info: { node: TreeDataNode; expanded: boolean }) => void;
  onSelect?: (keys: string[], info: { node: TreeDataNode; selected: boolean }) => void;
  selectedKeys?: string[];
  size?: ControlSize;
  treeData: TreeDataNode[];
}

export function Tree(props: TreeProps) {
  const [p, rest] = split(props, [
    'treeData',
    'defaultExpandedKeys',
    'expandedKeys',
    'defaultSelectedKeys',
    'selectedKeys',
    'size',
    'indent',
    'onSelect',
    'onExpand',
    'style',
  ]);
  const tree = computed(() => {
    const nodes = new Map<string, TreeDataNode>();
    function convert(node: TreeDataNode): TreeItem {
      nodes.set(node.key, node);
      return {
        id: node.key,
        label: node.title,
        disabled: node.disabled,
        children: node.children?.map(convert),
      };
    }
    return { items: p.treeData.map(convert), nodes };
  });
  const [expanded, change] = controllable(
    () => p.expandedKeys,
    p.defaultExpandedKeys ?? [],
    (keys, previous) => {
      const key =
        keys.find((k) => !previous.includes(k)) ?? previous.find((k) => !keys.includes(k));
      const node = key === undefined ? undefined : tree().nodes.get(key);
      if (node) p.onExpand?.(keys, { node, expanded: keys.includes(node.key) });
    },
  );

  const visible = computed(() => {
    const ids: string[] = [];
    const open = new Set(expanded());
    function visit(nodes: TreeDataNode[]) {
      for (const node of nodes) {
        ids.push(node.key);
        if (node.children && open.has(node.key)) visit(node.children);
      }
    }
    visit(p.treeData);
    return ids;
  });
  const [selected, select] = controllable(
    () => (p.selectedKeys === undefined ? undefined : (p.selectedKeys[0] ?? null)),
    p.defaultSelectedKeys?.[0] ?? null,
    (key) => {
      const node = key == null ? undefined : tree().nodes.get(key);
      if (node) p.onSelect?.([node.key], { node, selected: true });
    },
  );
  // NSH moves its selected row with the arrow keys. Treat that row as the
  // keyboard cursor until a press or Return commits the choice.
  const focus = partFocus(rest);
  const first = () => p.treeData.find((item) => !item.disabled)?.key;
  const cursor = signal<string | undefined>(undefined);
  // A click on the already focused treeitem leaves :focus-visible intact.
  // The native tree has one focus target shared by all its rows.
  const keyboardRow = signal<string | undefined>(undefined);
  effect(() => {
    const key = cursor() ?? selected() ?? first();
    if (focus.visible()) keyboardRow.set(key);
    else if (keyboardRow() !== key) keyboardRow.set(undefined);
  });
  const commit = (id: string) => {
    cursor.set(id);
    select(id);
  };
  let treeRef: TreeRef | undefined;
  return (
    <BaseTree
      {...rest}
      reveal
      expanded={expanded()}
      header={<Flexbox height={4} />}
      itemClass="disabled:opacity-50"
      itemStyle={{ marginHorizontal: 4, borderRadius: 8, justifyContent: 'center' }}
      items={tree().items}
      selected={cursor() ?? selected()}
      ref={(ref) => {
        treeRef = ref;
      }}
      renderItem={(item) => (
        <Flexbox style={{ paddingBottom: item.id === visible().at(-1) ? 4 : 0 }}>
          <Flexbox
            horizontal
            align="center"
            gap={10}
            height={metrics(p.size).height}
            paddingInline={6}
            style={{
              paddingLeft: 6 + item.depth * (p.indent ?? 20),
              borderRadius: getToken().radius,
              ...(keyboardRow() === item.id && focusRing()),
            }}
          >
            <Flexbox
              width={14}
              style={{
                ...transition('transform', 200),
                transform: [{ rotate: expanded().includes(item.id) ? '90deg' : '0deg' }],
              }}
            >
              {item.folder && (
                <Icon color={getToken().secondary} icon={ChevronRight} size="small" />
              )}
            </Flexbox>
            <Flexbox
              flex={1}
              focusable={false}
              height={metrics(p.size).height}
              justify="center"
              onPress={
                item.folder && !rest.disabled && !tree().nodes.get(item.id)?.disabled
                  ? () => {
                      treeRef?.focus();
                      commit(item.id);
                    }
                  : undefined
              }
            >
              <Flexbox
                hoverStyle={{ backgroundColor: getToken().fillTertiary }}
                style={{
                  alignSelf: 'flex-start',
                  maxWidth: '100%',
                  marginLeft: -6,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 6,
                  backgroundColor: item.id === selected() ? getToken().fillSecondary : undefined,
                }}
              >
                <Text fontSize={p.size === 'small' ? 12 : 14}>{item.label}</Text>
              </Flexbox>
            </Flexbox>
          </Flexbox>
        </Flexbox>
      )}
      style={[
        { margin: -4, height: Math.min(visible().length, 12) * metrics(p.size).height + 8 },
        p.style,
      ]}
      onExpandedChange={(e) => change(e.expanded)}
      onItemPress={(e) => commit(e.id)}
      onSelectedChange={(e) => cursor.set(e.selected)}
      onAction={(e) => {
        if (e.id !== selected()) commit(e.id);
      }}
      onFocusIn={() => {
        focus.events.onFocusIn();
        if (!cursor() && !selected()) cursor.set(first());
      }}
      onFocusOut={() => {
        cursor.set(undefined);
        focus.events.onFocusOut();
        keyboardRow.set(undefined);
      }}
    />
  );
}
