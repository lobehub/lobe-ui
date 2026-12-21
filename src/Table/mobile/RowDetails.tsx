'use client';

import MobileSheet from '@/internal/MobileSheet';

import type { RowModel } from '../engine/types';
import { renderColumnTitle } from '../pipeline/columnUtils';
import { useHeaderView, useTableView } from '../render/context';
import { sx } from '../render/filterUtils';
import { columnOf, type ListSlots, renderLeaf } from './listSlots';
import { styles } from './style';

interface RowDetailsProps<T> {
  onClose: () => void;
  row?: RowModel<T>;
  slots: ListSlots<T>;
}

export const RowDetails = <T,>({ onClose, row, slots }: RowDetailsProps<T>) => {
  const { expand } = useTableView<T>();
  const { titleProps } = useHeaderView<T>();
  const { actions, details, title } = slots;

  const renderBody = ({ depth, index, record, renderIndex }: RowModel<T>) => (
    <>
      <dl className={sx(styles.detailList)}>
        {details.map((leaf) => (
          <div className={sx(styles.detailRow)} key={leaf.key}>
            <dt className={sx(styles.detailLabel)}>
              {renderColumnTitle(columnOf(leaf).title, titleProps)}
            </dt>
            <dd className={sx(styles.detailValue)}>{renderLeaf(leaf, record, renderIndex)}</dd>
          </div>
        ))}
      </dl>
      {expand.type === 'row' && (expand.rowExpandable?.(record) ?? true) && (
        <div className={sx(styles.detailExtra)}>
          {expand.expandedRowRender?.(record, index, depth + 1, true)}
        </div>
      )}
    </>
  );

  return (
    <MobileSheet
      open={Boolean(row)}
      title={row && title ? renderLeaf(title, row.record, row.renderIndex) : null}
      footer={
        row && actions ? (
          <div className={sx(styles.detailActions)}>
            {renderLeaf(actions, row.record, row.renderIndex)}
          </div>
        ) : undefined
      }
      onClose={onClose}
    >
      {row && renderBody(row)}
    </MobileSheet>
  );
};
