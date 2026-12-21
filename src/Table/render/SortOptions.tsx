'use client';

import { ArrowDown, ArrowUp, Check, RotateCcw } from 'lucide-react';

import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import { focusRing } from '@/styles/stylex/focusRing';

import type { SortOrder } from '../type';
import { sx } from './filterUtils';
import { sheetStyles } from './sheetStyle';

interface SortOptionsProps {
  clearable?: boolean;
  directions: readonly SortOrder[];
  label?: string;
  onSelect: (order: SortOrder | undefined) => void;
  order?: SortOrder;
}

export const SortOptions = ({
  clearable,
  directions,
  label,
  onSelect,
  order,
}: SortOptionsProps) => {
  const { t } = useTranslation(tableMessages);
  const choices: { icon: typeof ArrowUp; label: string; order: SortOrder | undefined }[] = [
    ...new Set(directions.filter(Boolean)),
  ].map((direction) => ({
    icon: direction === 'ascend' ? ArrowUp : ArrowDown,
    label: t(direction === 'ascend' ? 'table.sortAscending' : 'table.sortDescending'),
    order: direction,
  }));
  if (clearable) choices.push({ icon: RotateCcw, label: t('table.sortDefault'), order: undefined });

  return (
    <div aria-label={label} role="radiogroup">
      {choices.map((choice) => {
        const checked = (order ?? undefined) === choice.order;
        return (
          <button
            aria-checked={checked}
            className={sx(sheetStyles.option, focusRing.info)}
            key={choice.order ?? 'none'}
            role="radio"
            type="button"
            onClick={() => onSelect(choice.order)}
          >
            <Icon className={sx(sheetStyles.optionIcon)} icon={choice.icon} size={18} />
            <span className={sx(sheetStyles.optionLabel)}>{choice.label}</span>
            {checked && <Icon icon={Check} size={18} />}
          </button>
        );
      })}
    </div>
  );
};
