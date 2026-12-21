'use client';

import clsx from 'clsx';
import { Check, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react';
import { type Key, type ReactNode, useState } from 'react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import MobileSheet from '@/internal/MobileSheet';
import { focusRing } from '@/styles/stylex/focusRing';

import { renderColumnTitle } from '../pipeline/columnUtils';
import type { FiltersState, FilterState } from '../pipeline/useFilter';
import { useHeaderView } from '../render/context';
import FilterPanel from '../render/FilterPanel';
import { FILTER_CLS, sameKeys, sx } from '../render/filterUtils';
import { sheetStyles } from '../render/sheetStyle';
import { useFilterConfirmText } from '../render/useFilterConfirmText';
import type { TableColumnFilterItem, TableColumnType } from '../type';
import { styles } from './style';

const MAX_INLINE_OPTIONS = 8;

type Draft = Record<string, Key[]>;

const fitsInline = ({ filterDropdown, filterMode, filters, filterSearch }: TableColumnType<any>) =>
  filterDropdown === undefined &&
  !filterSearch &&
  filterMode !== 'tree' &&
  Boolean(filters?.length) &&
  filters!.length <= MAX_INLINE_OPTIONS &&
  filters!.every(({ children }) => !children?.length);

const flatten = (filters: readonly TableColumnFilterItem[] = []): TableColumnFilterItem[] =>
  filters.flatMap((item) => [item, ...flatten(item.children)]);

const resetKeysOf = ({
  defaultFilteredValue,
  filterResetToDefaultFilteredValue,
}: TableColumnType<any>): Key[] =>
  filterResetToDefaultFilteredValue ? (defaultFilteredValue ?? []).map(String) : [];

const keysOf = (state: FilterState<any>) => (state.filteredKeys ?? []) as Key[];

export const FilterEntry = <T,>() => {
  const { t } = useTranslation(tableMessages);
  const { applyFilters, countFiltered, filterStates, getPopupContainer, locale, titleProps } =
    useHeaderView<T>();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({});
  const [pageKey, setPageKey] = useState<string | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const confirmText = useFilterConfirmText(locale, countFiltered);

  const states = filterStates.filter(({ column }) => column.filters || column.filterDropdown);
  if (states.length === 0) return null;

  const activeCount = states.filter((state) => keysOf(state).length > 0).length;
  const page = states.find(({ key }) => key === pageKey);
  const draftOf = (state: FilterState<T>) => draft[state.key] ?? keysOf(state);
  const setKeys = (key: string, keys: Key[]) => setDraft((prev) => ({ ...prev, [key]: keys }));
  const titleOf = ({ column }: FilterState<T>) => renderColumnTitle(column.title, titleProps);

  const changesOf = (list: FilterState<T>[]): FiltersState =>
    Object.fromEntries(
      list
        .filter((state) => !sameKeys(draftOf(state), keysOf(state)))
        .map((state) => [state.key, draftOf(state).length > 0 ? draftOf(state) : null]),
    );

  const goBack = () => {
    setPageKey(null);
    setSearchValue('');
  };
  const close = (applied: FilterState<T>[]) => {
    setOpen(false);
    const changes = changesOf(applied);
    if (Object.keys(changes).length > 0) applyFilters(changes);
  };

  const renderInline = (state: FilterState<T>) => {
    const { filterMultiple = true, filters } = state.column;
    const selected = draftOf(state).map(String);
    return (
      <div className={sx(styles.chips)}>
        {filters!.map((item) => {
          const key = String(item.value);
          const checked = selected.includes(key);
          const next = checked
            ? selected.filter((value) => value !== key)
            : filterMultiple
              ? [...selected, key]
              : [key];
          return (
            <button
              aria-pressed={checked}
              key={key}
              type="button"
              className={sx(
                styles.chip,
                styles.chipLarge,
                checked && styles.chipActive,
                focusRing.info,
              )}
              onClick={() => setKeys(state.key, next)}
            >
              {checked && <Icon icon={Check} size={14} />}
              {item.text}
            </button>
          );
        })}
      </div>
    );
  };

  const renderSummary = (state: FilterState<T>): ReactNode => {
    const selected = draftOf(state).map(String);
    if (selected.length === 0) return t('table.filterAll');
    const texts = flatten(state.column.filters).filter(({ value }) =>
      selected.includes(String(value)),
    );
    if (texts.length === 0) return selected.length;
    return texts.map(({ text, value }, index) => (
      <span key={String(value)}>
        {index > 0 && ', '}
        {text}
      </span>
    ));
  };

  const renderPage = (state: FilterState<T>) => {
    const { column, key } = state;
    const { filterDropdown, filterDropdownProps = {}, filters } = column;
    let content: ReactNode;
    if (typeof filterDropdown === 'function') {
      content = filterDropdown({
        clearFilters: ({ closeDropdown, confirm } = {}) => {
          setKeys(key, resetKeysOf(column));
          if (closeDropdown || confirm) goBack();
        },
        close: goBack,
        confirm: ({ closeDropdown = true } = {}) => closeDropdown && goBack(),
        filters,
        prefixCls: `${FILTER_CLS}-dropdown-custom`,
        selectedKeys: draftOf(state),
        setSelectedKeys: (keys) => setKeys(key, keys),
        visible: true,
      });
    } else if (filterDropdown !== undefined) {
      content = filterDropdown;
    } else {
      content = (
        <FilterPanel
          touch
          column={column}
          locale={locale}
          resetDisabled={false}
          searchValue={searchValue}
          selectedKeys={draftOf(state)}
          setSelectedKeys={(keys) => setKeys(key, keys)}
          onConfirm={goBack}
          onReset={() => setKeys(key, resetKeysOf(column))}
          onSearchChange={setSearchValue}
        />
      );
    }
    const popupRender = filterDropdownProps.popupRender ?? filterDropdownProps.dropdownRender;
    return (
      <div className={clsx(`${FILTER_CLS}-dropdown`, filterDropdownProps.className)}>
        {popupRender ? popupRender(content) : content}
      </div>
    );
  };

  const renderAll = () =>
    states.map((state) =>
      fitsInline(state.column) ? (
        <div aria-label={state.key} key={state.key} role="group">
          <div className={sx(sheetStyles.sectionTitle)}>{titleOf(state)}</div>
          {renderInline(state)}
        </div>
      ) : (
        <button
          className={sx(sheetStyles.option, focusRing.info)}
          key={state.key}
          type="button"
          onClick={() => setPageKey(state.key)}
        >
          <span>{titleOf(state)}</span>
          <span className={sx(styles.metas, styles.second)} style={{ textAlign: 'end' }}>
            {renderSummary(state)}
          </span>
          <Icon className={sx(sheetStyles.optionIcon)} icon={ChevronRight} size={18} />
        </button>
      ),
    );

  const scope = page ? [page] : states;
  const resetDisabled = scope.every((state) =>
    sameKeys(draftOf(state).map(String), resetKeysOf(state.column).map(String)),
  );

  return (
    <>
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        className={sx(styles.chip, activeCount > 0 && styles.chipActive, focusRing.info)}
        ref={setTrigger}
        type="button"
        onClick={() => {
          setDraft({});
          goBack();
          setOpen(true);
        }}
      >
        <Icon icon={ListFilter} size={14} />
        {t('table.filter')}
        {activeCount > 0 && ` · ${activeCount}`}
      </button>
      <MobileSheet
        container={open && trigger ? getPopupContainer?.(trigger) : undefined}
        open={open}
        title={page ? titleOf(page) : t('table.filter')}
        footer={
          open && (
            <>
              <Button
                className={sx(sheetStyles.footerButton)}
                disabled={resetDisabled}
                size="large"
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    ...Object.fromEntries(
                      scope.map(({ column, key }) => [key, resetKeysOf(column)]),
                    ),
                  }))
                }
              >
                {locale.filterReset}
              </Button>
              <Button
                className={sx(sheetStyles.footerConfirm)}
                size="large"
                variant="primary"
                onClick={() => close(states)}
              >
                {confirmText(changesOf(states))}
              </Button>
            </>
          )
        }
        leading={
          page && (
            <button
              aria-label={t('table.filterBack')}
              className={sx(styles.iconButton, focusRing.info)}
              style={{ marginBlock: -8, marginInline: '-12px -8px' }}
              type="button"
              onClick={goBack}
            >
              <Icon icon={ChevronLeft} size={20} />
            </button>
          )
        }
        onClose={() => close(states.filter(({ column }) => column.filterOnClose !== false))}
      >
        {open && (page ? renderPage(page) : renderAll())}
      </MobileSheet>
    </>
  );
};
