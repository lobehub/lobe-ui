import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import ReceiptCard from '@/ReceiptCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

const props = {
  date: 'Oct 14, 2026',
  items: [{ name: 'Brass fountain pen', price: 64 }],
  merchant: 'Fieldnote Supply Co.',
  orderId: '#FN-48213',
  status: 'Paid',
};

describe('ReceiptCard in A2uiScope', () => {
  test('a wide meta separator and a soft tone status pill', () => {
    const { container } = render(
      <A2uiScope>
        <ReceiptCard {...props} />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-receipt-card'), a2uiStyles.card);
    expect(container.querySelector('.lobe-receipt-card__meta')?.textContent).toBe(
      'Order #FN-48213  ·  Oct 14, 2026',
    );
    const status = screen.getByText('Paid');
    expect(status.classList).toContain('lobe-receipt-card__status');
    expectStyled(status, a2uiToneSoft.positive);
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });
});
