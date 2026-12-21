'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useId, useState } from 'react';

import Button from '@/Button';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import { InputNumber } from '@/Input';
import MobileSheet from '@/internal/MobileSheet';
import { focusRing } from '@/styles/stylex/focusRing';

import type { PaginationState } from '../pipeline/useTableState';
import { sx } from '../render/filterUtils';
import { sheetStyles } from '../render/sheetStyle';
import type { TablePaginationConfig } from '../type';
import { styles } from './style';

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];
const MAX_PAGE_CHIPS = 30;

interface ListPagerProps {
  config: TablePaginationConfig;
  framed: boolean;
  onChange: (next: PaginationState) => void;
  page: PaginationState;
  total: number;
}

export const ListPager = ({ config, framed, onChange, page, total }: ListPagerProps) => {
  const { t } = useTranslation(tableMessages);
  const [open, setOpen] = useState(false);
  const jumpId = useId();
  const { disabled, hideOnSinglePage, pageSizeOptions, showSizeChanger } = config;
  const { pageIndex, pageSize } = page;
  const pages = Math.ceil(total / pageSize);
  const [target, setTarget] = useState<number | null>(pageIndex + 1);
  if (total <= 0 || (hideOnSinglePage && pages <= 1)) return null;

  const sizes = (pageSizeOptions ?? DEFAULT_PAGE_SIZES).map(Number);
  const goTo = (next: number) => {
    onChange({ pageIndex: Math.min(pages, Math.max(1, next)) - 1, pageSize });
    setOpen(false);
  };
  const chip = (value: number, current: boolean, onClick: () => void) => (
    <button
      aria-pressed={current}
      key={value}
      type="button"
      className={sx(
        styles.chip,
        styles.chipLarge,
        styles.chipSquare,
        current && styles.chipActive,
        focusRing.info,
      )}
      onClick={onClick}
    >
      {value}
    </button>
  );

  return (
    <div className={sx(styles.pager, framed && styles.unruled)}>
      <span className={sx(styles.pagerRange)}>
        {`${pageIndex * pageSize + 1}-${Math.min(total, (pageIndex + 1) * pageSize)} / ${total}`}
      </span>
      <button
        aria-label={t('table.prevPage')}
        className={sx(styles.iconButton, focusRing.info)}
        disabled={disabled || pageIndex <= 0}
        type="button"
        onClick={() => goTo(pageIndex)}
      >
        <Icon icon={ChevronLeft} size={18} />
      </button>
      <button
        aria-haspopup="dialog"
        className={sx(styles.pageButton, focusRing.info)}
        disabled={disabled}
        type="button"
        onClick={() => {
          setTarget(pageIndex + 1);
          setOpen(true);
        }}
      >
        {pageIndex + 1} / {pages}
      </button>
      <button
        aria-label={t('table.nextPage')}
        className={sx(styles.iconButton, focusRing.info)}
        disabled={disabled || pageIndex >= pages - 1}
        type="button"
        onClick={() => goTo(pageIndex + 2)}
      >
        <Icon icon={ChevronRight} size={18} />
      </button>
      <MobileSheet open={open} title={t('table.pages')} onClose={() => setOpen(false)}>
        {open && (
          <>
            {showSizeChanger !== false && (
              <>
                <div className={sx(sheetStyles.sectionTitle)}>{t('table.pageSize')}</div>
                <div className={sx(styles.chips)}>
                  {sizes.map((size) =>
                    chip(size, size === pageSize, () =>
                      onChange({
                        pageIndex: Math.floor((pageIndex * pageSize) / size),
                        pageSize: size,
                      }),
                    ),
                  )}
                </div>
              </>
            )}
            <label className={sx(sheetStyles.sectionTitle)} htmlFor={jumpId}>
              {t('table.goToPage')}
            </label>
            {pages <= MAX_PAGE_CHIPS ? (
              <div className={sx(styles.chips)}>
                {Array.from({ length: pages }, (_, index) =>
                  chip(index + 1, index === pageIndex, () => goTo(index + 1)),
                )}
              </div>
            ) : (
              <form
                className={sx(styles.pageJump)}
                onSubmit={(event) => {
                  event.preventDefault();
                  if (target) goTo(target);
                }}
              >
                <InputNumber
                  id={jumpId}
                  max={pages}
                  min={1}
                  size="large"
                  style={{ flex: 1 }}
                  value={target}
                  onChange={(value) => setTarget(value === null ? null : Number(value))}
                />
                <Button disabled={!target} htmlType="submit" size="large" variant="primary">
                  {t('table.goToPage')}
                </Button>
              </form>
            )}
          </>
        )}
      </MobileSheet>
    </div>
  );
};
