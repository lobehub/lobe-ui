import { type Key, type ReactNode, useEffect, useReducer, useRef, useState } from 'react';

import { useStableValue } from '@/hooks/useStableValue';

import type { FilterKeys, FilterState } from '../pipeline/useFilter';
import type { TableColumnType, TableFilterDropdownProps, TableLocale } from '../type';
import FilterPanel from './FilterPanel';
import { FILTER_CLS, sameKeys } from './filterUtils';

const DEPRECATED_PROPS = [
  ['filterDropdownOpen', 'filterDropdownProps.open'],
  ['onFilterDropdownOpenChange', 'filterDropdownProps.onOpenChange'],
] as const;
const warnedProps = new Set<string>();

const warnDeprecated = (column: object) => {
  if (process.env.NODE_ENV === 'production') return;
  for (const [name, replacement] of DEPRECATED_PROPS) {
    if (name in column && !warnedProps.has(name)) {
      warnedProps.add(name);
      console.warn(`[Table] \`${name}\` is deprecated. Please use \`${replacement}\` instead.`);
    }
  }
};

const useSyncKeys = (initial: Key[]) => {
  const ref = useRef(initial);
  const [, rerender] = useReducer((count: number) => count + 1, 0);
  return [
    () => ref.current,
    (next: Key[]) => {
      ref.current = next;
      rerender();
    },
  ] as const;
};

export type FilterLocale = Pick<
  TableLocale,
  | 'filterCheckAll'
  | 'filterConfirm'
  | 'filterEmptyText'
  | 'filterReset'
  | 'filterSearchPlaceholder'
  | 'filterTitle'
>;

export interface ColumnFilterOptions<T> {
  column: TableColumnType<T>;
  columnKey: string;
  filterState?: FilterState<T>;
  locale: FilterLocale;
  triggerFilter: (columnKey: string, filteredKeys: FilterKeys) => void;
}

export const useColumnFilter = <T,>({
  column,
  columnKey,
  filterState,
  locale,
  triggerFilter,
}: ColumnFilterOptions<T>) => {
  const {
    defaultFilteredValue,
    filterDropdown,
    filterDropdownOpen,
    filterDropdownProps = {},
    filterOnClose = true,
    filterResetToDefaultFilteredValue,
    filters,
    onFilterDropdownOpenChange,
  } = column;

  warnDeprecated(column);
  const [visible, setVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const open = filterDropdownProps.open ?? filterDropdownOpen ?? visible;
  const filtered = Boolean(filterState?.filteredKeys?.length || filterState?.forceFiltered);

  const resetKeys = filterResetToDefaultFilteredValue
    ? (defaultFilteredValue ?? []).map(String)
    : [];

  const triggerOpen = (next: boolean) => {
    setVisible(next);
    // The search box starts empty every time the panel opens.
    setSearchValue('');
    filterDropdownProps.onOpenChange?.(next);
    onFilterDropdownOpenChange?.(next);
  };

  // Booleans only come from `filteredValue`; the panel works with keys, like antd.
  // Controlled keys arrive as a new array on every parent render; an unstable value would throw the
  // draft away when the open sheet changes the sort.
  const propFilteredKeys = useStableValue(filterState?.filteredKeys as Key[] | null | undefined);
  const [getSelectedKeys, setSelectedKeys] = useSyncKeys(propFilteredKeys ?? []);

  useEffect(() => {
    if (open) setSelectedKeys(propFilteredKeys ?? []);
    // `setSelectedKeys` is stable in behavior; re-sync only on open / applied-keys change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [propFilteredKeys, open]);

  const internalTriggerFilter = (keys: Key[] | null) => {
    const mergedKeys = keys?.length ? keys : null;
    if (mergedKeys === null && !propFilteredKeys) return;
    if (sameKeys(mergedKeys, propFilteredKeys)) return;
    triggerFilter(columnKey, mergedKeys);
  };

  const onConfirm = () => {
    triggerOpen(false);
    internalTriggerFilter(getSelectedKeys());
  };

  const onReset: NonNullable<TableFilterDropdownProps['clearFilters']> = ({
    closeDropdown = false,
    confirm = false,
  } = {}) => {
    if (confirm) internalTriggerFilter([]);
    if (closeDropdown) triggerOpen(false);
    setSearchValue('');
    setSelectedKeys(resetKeys);
  };

  const doFilter: TableFilterDropdownProps['confirm'] = ({ closeDropdown = true } = {}) => {
    if (closeDropdown) triggerOpen(false);
    internalTriggerFilter(getSelectedKeys());
  };

  const onOpenChange = (next: boolean) => {
    if (next && propFilteredKeys !== undefined) setSelectedKeys(propFilteredKeys ?? []);
    if (!next && !filterDropdown && filterOnClose) onConfirm();
    else triggerOpen(next);
  };

  const resetDisabled = sameKeys(resetKeys, getSelectedKeys().map(String));

  const renderContent = (touch = false): ReactNode => {
    let content: ReactNode;
    if (typeof filterDropdown === 'function') {
      content = filterDropdown({
        clearFilters: onReset,
        close: () => triggerOpen(false),
        confirm: doFilter,
        filters,
        prefixCls: `${FILTER_CLS}-dropdown-custom`,
        selectedKeys: getSelectedKeys(),
        setSelectedKeys,
        visible: open,
      });
    } else if (filterDropdown !== undefined) {
      content = filterDropdown;
    } else {
      content = (
        <FilterPanel
          column={column}
          locale={locale}
          resetDisabled={resetDisabled}
          searchValue={searchValue}
          selectedKeys={getSelectedKeys()}
          setSelectedKeys={setSelectedKeys}
          touch={touch}
          onConfirm={onConfirm}
          onReset={() => onReset()}
          onSearchChange={setSearchValue}
        />
      );
    }
    const popupRender = filterDropdownProps.popupRender ?? filterDropdownProps.dropdownRender;
    return popupRender ? popupRender(content) : content;
  };

  return {
    custom: filterDropdown !== undefined,
    filtered,
    onConfirm,
    onOpenChange,
    onReset,
    open,
    renderContent,
    resetDisabled,
    searching: searchValue !== '',
    selectedKeys: getSelectedKeys(),
  };
};
