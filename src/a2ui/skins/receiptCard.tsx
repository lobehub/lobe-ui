import * as stylex from '@stylexjs/stylex';

import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import { receiptCardClasses } from '@/ReceiptCard/stable';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';

// Adapted from CopilotKit a2ui-playground (MIT), `renderers/domain.tsx` ReceiptCard.
const styles = stylex.create({
  dashed: {
    borderBlockStartColor: a2ui.overlay12,
  },
  footer: {
    fontSize: 12,
  },
  icon: {
    borderColor: a2ui.line,
    borderRadius: 10,
    borderStyle: 'solid',
    borderWidth: 1,
    color: 'var(--lobe-purple-active)',
  },
  merchant: {
    color: null,
    fontSize: 14.5,
    letterSpacing: '-0.025em',
  },
  meta: {
    color: a2ui.fgMuted,
    fontSize: 11.5,
  },
  name: {
    fontSize: 13,
    fontWeight: 500,
  },
  price: {
    fontSize: 13,
  },
  qty: {
    borderRadius: 6,
    fontSize: 10.5,
    fontWeight: 600,
  },
  root: {
    fontSize: null,
  },
  row: {
    fontSize: 12.5,
  },
  status: {
    borderRadius: 999,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingBlock: 2,
    paddingInline: 8,
    alignItems: 'center',
    display: 'inline-flex',
    flexShrink: 0,
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.5,
    textTransform: 'capitalize',
    whiteSpace: 'nowrap',
  },
  totalAmount: {
    fontSize: 18,
    letterSpacing: '-0.025em',
  },
  totalLabel: {
    fontSize: 13,
  },
});

export const receiptCardSkin: SkinRegistry['receiptCard'] = {
  props: {
    metaSeparator: '  ·  ',
    statusRender: (status, tone) => (
      <span {...styleProps([styles.status, a2uiToneSoft[tone]], receiptCardClasses('status'))}>
        {status}
      </span>
    ),
  },
  styles: () => ({
    dashed: styles.dashed,
    footer: styles.footer,
    icon: styles.icon,
    merchant: styles.merchant,
    meta: styles.meta,
    name: styles.name,
    note: styles.meta,
    price: styles.price,
    qty: styles.qty,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    row: styles.row,
    totalAmount: styles.totalAmount,
    totalLabel: styles.totalLabel,
  }),
};
