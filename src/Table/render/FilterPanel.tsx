'use client';

import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import clsx from 'clsx';
import { Search } from 'lucide-react';
import { type Key, type ReactNode, useMemo } from 'react';

import Button from '@/Button';
import { Checkbox } from '@/Checkbox';
import Empty from '@/Empty';
import Icon from '@/Icon';
import { Input } from '@/Input';
import { Radio } from '@/Radio';
import Tree, { conductCheck, type TreeDataNode } from '@/Tree';

import { PREFIX_CLS } from '../constants';
import { flattenFilterKeys } from '../pipeline/useFilter';
import { styles } from '../style';
import type { TableColumnFilterItem, TableColumnType, TableLocale } from '../type';
import { FILTER_CLS, findLineage, sx, textMatches } from './filterUtils';
import { sheetStyles } from './sheetStyle';

export interface FilterPanelProps<T> {
  column: TableColumnType<T>;
  locale: Pick<
    TableLocale,
    | 'filterCheckAll'
    | 'filterConfirm'
    | 'filterEmptyText'
    | 'filterReset'
    | 'filterSearchPlaceholder'
  >;
  onConfirm: () => void;
  onReset: () => void;
  onSearchChange: (value: string) => void;
  resetDisabled: boolean;
  searchValue: string;
  selectedKeys: Key[];
  setSelectedKeys: (keys: Key[]) => void;
  touch?: boolean;
}

const FilterPanel = <T,>({
  column,
  locale,
  onConfirm,
  onReset,
  onSearchChange,
  resetDisabled,
  searchValue,
  selectedKeys,
  setSelectedKeys,
  touch = false,
}: FilterPanelProps<T>) => {
  const { filterMode = 'menu', filterMultiple = true, filters, filterSearch = false } = column;
  const normalizedSearch = searchValue.trim().toLowerCase();
  const selectedSet = new Set(selectedKeys.map(String));
  const allKeys = useMemo(() => flattenFilterKeys(filters).map(String), [filters]);

  const matches = (item: TableColumnFilterItem) =>
    typeof filterSearch === 'function'
      ? filterSearch(normalizedSearch, item)
      : textMatches(normalizedSearch, item.text);

  const toggleKey = (key: string, checked: boolean) => {
    if (!filterMultiple) return setSelectedKeys(checked ? [key] : []);
    const rest = selectedKeys.filter((item) => String(item) !== key);
    setSelectedKeys(checked ? [...rest, key] : rest);
  };

  const renderMenuItems = (items: readonly TableColumnFilterItem[]): ReactNode[] =>
    items.flatMap((item, index) => {
      const key = String(item.value);
      if (item.children) {
        const children = renderMenuItems(item.children);
        if (children.length === 0) return [];
        return [
          <div className={sx(styles.filterGroup)} key={key || index} role="group">
            <div
              className={clsx(
                sx(styles.filterGroupTitle, touch && sheetStyles.caption),
                `${FILTER_CLS}-dropdown-submenu-title`,
              )}
            >
              {item.text}
            </div>
            {children}
          </div>,
        ];
      }
      if (normalizedSearch && !matches(item)) return [];
      return [
        <div
          key={key}
          className={clsx(
            sx(styles.filterItem, touch && sheetStyles.item),
            `${FILTER_CLS}-dropdown-item`,
          )}
        >
          {filterMultiple ? (
            <Checkbox
              checked={selectedSet.has(key)}
              className={touch ? sx(sheetStyles.itemLabel) : undefined}
              size={touch ? 20 : undefined}
              onChange={(checked) => toggleKey(key, checked)}
            >
              {item.text}
            </Checkbox>
          ) : (
            <Radio
              className={touch ? sx(sheetStyles.itemLabel) : undefined}
              size={touch ? 20 : undefined}
              value={key}
            >
              {item.text}
            </Radio>
          )}
        </div>,
      ];
    });

  const toTreeData = (
    items: readonly TableColumnFilterItem[] | undefined,
    ancestorMatched = false,
  ): TreeDataNode[] =>
    (items ?? []).flatMap((item, index) => {
      const selfMatched = ancestorMatched || !normalizedSearch || matches(item);
      const children = item.children ? toTreeData(item.children, selfMatched) : undefined;
      if (!selfMatched && !children?.length) return [];
      return [
        {
          children,
          key: item.value !== undefined ? String(item.value) : String(index),
          title: item.text,
        },
      ];
    });

  const renderSearch = () =>
    filterSearch ? (
      <div
        className={clsx(
          sx(styles.filterSearch, touch && sheetStyles.search),
          `${PREFIX_CLS}-filter-dropdown-search`,
        )}
      >
        <Input
          allowClear
          placeholder={locale.filterSearchPlaceholder}
          prefix={<Icon icon={Search} size={touch ? 16 : 14} />}
          size={touch ? 'large' : 'small'}
          value={searchValue}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
    ) : null;

  const empty = (
    <Empty className={sx(styles.filterEmpty)} description={locale.filterEmptyText} imageSize={24} />
  );

  let body: ReactNode;
  if (!filters?.length) {
    body = empty;
  } else if (filterMode === 'tree') {
    const treeData = toTreeData(filters);
    // Searching prunes the tree, so cascade checks on the full tree and show the keys as is.
    const fullTreeData = normalizedSearch ? toTreeData(filters, true) : treeData;
    const onTreeCheck = (checked: boolean, node: TreeDataNode) => {
      if (!filterMultiple) return setSelectedKeys(checked ? [node.key] : []);
      const lineage = findLineage(fullTreeData, node.key);
      const base = conductCheck(fullTreeData, selectedKeys.map(String)).checked;
      if (checked) lineage?.subtree.forEach((key) => base.add(key));
      else
        [...(lineage?.subtree ?? []), ...(lineage?.ancestors ?? [])].forEach((key) =>
          base.delete(key),
        );
      setSelectedKeys([...conductCheck(fullTreeData, base).checked]);
    };
    body = (
      <>
        {renderSearch()}
        <div
          className={clsx(
            sx(styles.filterTree, touch && sheetStyles.list),
            `${PREFIX_CLS}-filter-dropdown-tree`,
          )}
        >
          {filterMultiple && (
            <Checkbox
              checked={selectedKeys.length > 0 && selectedKeys.length === allKeys.length}
              className={clsx(sx(styles.filterCheckAll), `${PREFIX_CLS}-filter-dropdown-checkall`)}
              indeterminate={selectedKeys.length > 0 && selectedKeys.length < allKeys.length}
              onChange={(checked) => setSelectedKeys(checked ? allKeys : [])}
            >
              {locale.filterCheckAll}
            </Checkbox>
          )}
          {treeData.length > 0 ? (
            <Tree
              checkable
              defaultExpandAll
              checkStrictly={!filterMultiple || Boolean(normalizedSearch)}
              checkedKeys={selectedKeys.map(String)}
              multiple={filterMultiple}
              selectedKeys={[]}
              size={touch ? 'large' : 'small'}
              treeData={treeData}
              onCheck={(_, { checked, node }) => onTreeCheck(checked, node)}
            />
          ) : (
            empty
          )}
        </div>
      </>
    );
  } else {
    const items = renderMenuItems(filters);
    const list = (
      <div
        className={clsx(
          sx(styles.filterMenu, touch && sheetStyles.list),
          `${FILTER_CLS}-dropdown-menu`,
        )}
      >
        {items}
      </div>
    );
    body = (
      <>
        {renderSearch()}
        {items.length === 0 ? (
          empty
        ) : filterMultiple ? (
          list
        ) : (
          <BaseRadioGroup
            value={selectedKeys.length ? String(selectedKeys[0]) : null}
            onValueChange={(value) => setSelectedKeys(value == null ? [] : [String(value)])}
          >
            {list}
          </BaseRadioGroup>
        )}
      </>
    );
  }

  if (touch) return body;

  return (
    <>
      {body}
      <div className={clsx(sx(styles.filterButtons), `${FILTER_CLS}-dropdown-btns`)}>
        <Button disabled={resetDisabled} size="small" variant="link" onClick={() => onReset()}>
          {locale.filterReset}
        </Button>
        <Button size="small" variant="primary" onClick={onConfirm}>
          {locale.filterConfirm}
        </Button>
      </div>
    </>
  );
};

export default FilterPanel;
