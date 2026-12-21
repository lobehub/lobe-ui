'use client';

import { List, ListChecks, Table2 } from 'lucide-react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import Segmented from '@/Segmented';
import { focusRing } from '@/styles/stylex/focusRing';

import { PREFIX_CLS } from '../constants';
import { useHeaderView, useSelectionView, useTableView } from '../render/context';
import { sx } from '../render/filterUtils';
import type { TableStoreState } from '../store/createTableStore';
import { useSelectionSummary, useTableStore } from '../store/hooks';
import { FilterEntry } from './FilterEntry';
import { columnOf, isFilterableColumn } from './listSlots';
import { SortEntry } from './SortEntry';
import { styles } from './style';
import type { MobileView } from './useMobileView';

interface ListToolbarProps {
  framed: boolean;
  mobile: MobileView;
  selectable: boolean;
}

const selectCount = (state: TableStoreState) => state.selectedKeys.size;

const SelectBar = ({ onCancel }: { onCancel: () => void }) => {
  const { t } = useTranslation(tableMessages);
  const { actions, hideSelectAll, type } = useSelectionView();
  const { locale } = useHeaderView();
  const count = useTableStore(selectCount);
  const summary = useSelectionSummary();
  return (
    <div className={sx(styles.selectBar)}>
      <Button
        type="text"
        onClick={() => {
          if (count > 0) actions.clear();
          onCancel();
        }}
      >
        {t('table.selectCancel')}
      </Button>
      <span aria-live="polite" className={sx(styles.selectCount)}>
        {t('table.selectedCount').replace('{count}', String(count))}
      </span>
      {type === 'radio' || hideSelectAll ? (
        <span style={{ width: 64 }} />
      ) : (
        <Button disabled={summary.disabled} type="text" onClick={actions.selectAll}>
          {summary.checked ? t('table.unselectAll') : locale.selectAll}
        </Button>
      )}
    </div>
  );
};

export const ListToolbar = ({ framed, mobile, selectable }: ListToolbarProps) => {
  const { t } = useTranslation(tableMessages);
  const { leafColumns } = useTableView();
  const { list, selecting, setSelecting, setSortOpen, setView, sortOpen, switchable } = mobile;

  const hasTools = leafColumns.some((leaf) => {
    const column = columnOf(leaf);
    return Boolean(column.sorter) || isFilterableColumn(column);
  });
  if (!hasTools && !switchable && !(selectable && list)) return null;

  return (
    <div className={`${sx(styles.toolbar, framed && styles.unruled)} ${PREFIX_CLS}-mobile-toolbar`}>
      {selecting ? (
        <SelectBar onCancel={() => setSelecting(false)} />
      ) : (
        <>
          <FilterEntry />
          <SortEntry open={sortOpen} onOpenChange={setSortOpen} />
          <span className={sx(styles.toolbarSpace)} />
          {selectable && list && (
            <button
              aria-label={t('table.selectRows')}
              className={sx(styles.chip, styles.chipIcon, focusRing.info)}
              type="button"
              onClick={() => setSelecting(true)}
            >
              <Icon icon={ListChecks} size={16} />
            </button>
          )}
          {switchable && (
            <Segmented<'list' | 'table'>
              aria-label={t('table.view')}
              value={list ? 'list' : 'table'}
              options={[
                {
                  icon: <Icon aria-label={t('table.viewList')} icon={List} size={16} />,
                  title: t('table.viewList'),
                  value: 'list',
                },
                {
                  icon: <Icon aria-label={t('table.viewTable')} icon={Table2} size={16} />,
                  title: t('table.viewTable'),
                  value: 'table',
                },
              ]}
              onChange={setView}
            />
          )}
        </>
      )}
    </div>
  );
};
