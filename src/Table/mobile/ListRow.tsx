'use client';

import clsx from 'clsx';
import { ChevronDown, ChevronRight, Ellipsis } from 'lucide-react';
import { type HTMLAttributes, type MouseEvent, type ReactNode, useId } from 'react';

import { Checkbox } from '@/Checkbox';
import tableMessages from '@/i18n/resources/en/table';
import { useTranslation } from '@/i18n/useTranslation';
import Icon from '@/Icon';
import { focusRing } from '@/styles/stylex/focusRing';

import type { RowModel } from '../engine/types';
import { renderColumnTitle } from '../pipeline/columnUtils';
import { useHeaderView, useSelectionView, useTableView } from '../render/context';
import { sx } from '../render/filterUtils';
import { useRowExpanded, useRowHalfSelected, useRowSelected } from '../store/hooks';
import type { TableSize } from '../type';
import { columnOf, type ListSlots, renderLeaf } from './listSlots';
import { styles } from './style';
import { useRowGesture } from './useRowGesture';

const INTERACTIVE =
  'a, button, input, label, select, textarea, [role="button"], [role="checkbox"], [role="switch"]';

const ROW_PADDING: Record<TableSize, number> = { large: 16, middle: 10, small: 4 };

interface ListRowProps<T> {
  onDetails: () => void;
  onLongPress?: () => void;
  onSwipe: (open: boolean) => void;
  onTap: () => boolean;
  renderListItem?: (record: T, index: number) => ReactNode;
  row: RowModel<T>;
  selecting: boolean;
  size: TableSize;
  slots: ListSlots<T>;
  swiped: boolean;
}

export const ListRow = <T,>({
  onDetails,
  onLongPress,
  onSwipe,
  onTap,
  renderListItem,
  row,
  selecting,
  size,
  slots,
  swiped,
}: ListRowProps<T>) => {
  const { t } = useTranslation(tableMessages);
  const { depth, hasChildren, index, key, record, renderIndex } = row;
  const { expand, onRow, prefixCls, rowClassName } = useTableView<T>();
  const { titleProps } = useHeaderView<T>();
  const selection = useSelectionView<T>();
  const selected = useRowSelected(key);
  const halfSelected = useRowHalfSelected(key);
  const expanded = useRowExpanded(key);
  const titleId = useId();

  const { actions, metas, title, values } = slots;
  const { onClick: onRowClick, ...rowProps } = (onRow?.(record, index) ??
    {}) as HTMLAttributes<HTMLDivElement>;
  const boxProps = selection.checkboxPropsMap.get(key);
  const disabled = selecting && Boolean(boxProps?.disabled);
  const swipeable = Boolean(actions) && !selecting;
  const nested = expand.type === 'nest' && hasChildren;

  const { actionsRef, contentRef, handlers, revealed } = useRowGesture({
    onLongPress: selecting || boxProps?.disabled ? undefined : onLongPress,
    onSwipe: swipeable ? onSwipe : undefined,
    swiped,
  });

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as Element;
    const control = target.closest(INTERACTIVE);
    const own = control?.hasAttribute('data-row-target');
    if (control && !own && event.currentTarget.contains(control)) return;
    if (onTap()) return;
    if (selecting) {
      if (disabled) return;
      if (selection.type === 'radio') selection.actions.selectRadio(key, event.nativeEvent);
      else selection.actions.toggleCheckbox(key, selected, event.nativeEvent);
      boxProps?.onChange?.(!selected);
      return;
    }
    if (nested) expand.toggle(record, event);
    else if (onRowClick) onRowClick(event);
    else onDetails();
  };

  const valueNode = (position: number) => {
    const leaf = values[position];
    return leaf ? renderLeaf(leaf, record, renderIndex) : null;
  };
  const hasSecondLine = metas.length > 0 || values.length > 1;

  const content = renderListItem ? (
    renderListItem(record, renderIndex)
  ) : (
    <>
      <div className={sx(styles.line)}>
        <div className={sx(styles.title)} id={titleId}>
          {title && renderLeaf(title, record, renderIndex)}
        </div>
        {values.length > 0 && <div className={sx(styles.value)}>{valueNode(0)}</div>}
      </div>
      {hasSecondLine && (
        <div className={sx(styles.line, styles.second)}>
          <div className={sx(styles.metas)}>
            {metas.map((leaf, position) => (
              <span className={sx(styles.metaItem)} key={leaf.key}>
                {position > 0 && ' · '}
                {renderLeaf(leaf, record, renderIndex)}
              </span>
            ))}
          </div>
          {values.length > 1 && (
            <div className={sx(styles.valueSecond)}>
              <span className={sx(styles.valueLabel)}>
                {renderColumnTitle(columnOf(values[1]).title, titleProps)}
              </span>
              {valueNode(1)}
            </div>
          )}
        </div>
      )}
    </>
  );

  const padding = ROW_PADDING[size];
  return (
    <div
      {...rowProps}
      data-row-key={key}
      role="listitem"
      style={{ ...rowProps.style, WebkitTouchCallout: 'none' }}
      className={clsx(
        sx(styles.row, styles.rowRuled),
        `${prefixCls}-list-item`,
        typeof rowClassName === 'function' ? rowClassName(record, index, depth) : rowClassName,
        rowProps.className,
      )}
      {...handlers}
    >
      <div className={sx(styles.track)} ref={contentRef}>
        <div
          className={sx(
            styles.rowContent,
            styles.rowPressed,
            selected && styles.rowSelected,
            disabled && styles.rowDisabled,
          )}
          style={{
            minHeight: 44 + padding * 2,
            paddingBlock: padding,
            paddingInlineStart: depth > 0 ? 16 + depth * 30 : undefined,
          }}
          onClick={onClick}
        >
          <button
            aria-checked={selecting ? (halfSelected ? 'mixed' : selected) : undefined}
            aria-disabled={disabled || undefined}
            aria-expanded={nested && !selecting ? expanded : undefined}
            aria-haspopup={!selecting && !nested && !onRowClick ? 'dialog' : undefined}
            aria-label={renderListItem ? t('table.details') : undefined}
            aria-labelledby={renderListItem ? undefined : titleId}
            className={sx(styles.rowTarget, focusRing.info)}
            data-row-target=""
            role={selecting ? (selection.type === 'radio' ? 'radio' : 'checkbox') : undefined}
            type="button"
          />
          {selecting && (
            <span aria-hidden inert style={{ display: 'inline-flex', pointerEvents: 'none' }}>
              <Checkbox
                checked={selected}
                indeterminate={halfSelected}
                shape={selection.type === 'radio' ? 'circle' : 'square'}
                size={20}
              />
            </span>
          )}
          {nested && <Icon icon={expanded ? ChevronDown : ChevronRight} size={18} />}
          <div className={sx(styles.rowMain)}>{content}</div>
          {!selecting && (nested || onRowClick) && (
            <button
              aria-haspopup="dialog"
              aria-label={t('table.details')}
              className={sx(styles.iconButton, styles.more, focusRing.info)}
              type="button"
              onClick={onDetails}
            >
              <Icon icon={Ellipsis} size={18} />
            </button>
          )}
        </div>
        {actions && revealed && (
          <div className={sx(styles.actions)} inert={!swiped} ref={actionsRef}>
            {renderLeaf(actions, record, renderIndex)}
          </div>
        )}
      </div>
    </div>
  );
};
