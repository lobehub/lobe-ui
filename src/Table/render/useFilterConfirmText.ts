import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';

import type { FiltersState } from '../pipeline/useFilter';
import type { TableLocale } from '../type';

export const useFilterConfirmText = (
  locale: Pick<TableLocale, 'filterConfirm'>,
  countFiltered: (changes: FiltersState) => number | undefined,
) => {
  const { t } = useTranslation(tableMessages);
  return (changes: FiltersState) => {
    if (locale.filterConfirm !== t('table.filterConfirm')) return locale.filterConfirm;
    const count = countFiltered(changes);
    return count === undefined
      ? t('table.filterApply')
      : t('table.filterShowCount').replace('{count}', count.toLocaleString());
  };
};
