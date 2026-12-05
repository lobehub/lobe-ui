'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { styleProps } from '@/styles/stylex/props';

import { tableClasses } from '../stable';
import { chromeStyles as styles } from '../style';
import type { TableSkinStyles } from './skinStyles';

interface CompactPagerProps {
  nextLabel: string;
  ofLabel: string;
  onChange: (pageIndex: number) => void;
  pageIndex: number;
  pageSize: number;
  prevLabel: string;
  skin: TableSkinStyles;
  total: number;
}

export const CompactPager = ({
  nextLabel,
  ofLabel,
  onChange,
  pageIndex,
  pageSize,
  prevLabel,
  skin,
  total,
}: CompactPagerProps) => {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(total, (pageIndex + 1) * pageSize);
  const button = styleProps([styles.pagerButton, skin.pagerButton]);
  return (
    <div {...styleProps([styles.pager, skin.pager], tableClasses('pager'))}>
      <span {...styleProps([styles.pagerText, skin.pagerText])}>
        {from}-{to} {ofLabel} {total}
      </span>
      <div {...styleProps([styles.pagerButtons, skin.pagerButtons])}>
        <button
          {...button}
          aria-label={prevLabel}
          disabled={pageIndex <= 0}
          type="button"
          onClick={() => onChange(pageIndex - 1)}
        >
          <ChevronLeft size={12} />
        </button>
        <span {...styleProps([styles.pagerIndex, skin.pagerIndex])}>
          {pageIndex + 1} / {pageCount}
        </span>
        <button
          {...button}
          aria-label={nextLabel}
          disabled={pageIndex >= pageCount - 1}
          type="button"
          onClick={() => onChange(pageIndex + 1)}
        >
          <ChevronRight size={12} />
        </button>
      </div>
    </div>
  );
};
