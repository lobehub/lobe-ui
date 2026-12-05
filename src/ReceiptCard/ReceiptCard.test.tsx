import { render, screen } from '@testing-library/react';

import ReceiptCard from './ReceiptCard';

const props = {
  date: 'Oct 14, 2026',
  discount: 10,
  items: [
    { name: 'Dot grid notebook, A5', price: 18, qty: 2 },
    { name: 'Brass fountain pen', note: 'Fine nib, engraved', price: 64 },
    { name: 'Ink cartridges, blue black', price: 6.5, qty: 3 },
  ],
  merchant: 'Fieldnote Supply Co.',
  orderId: '#FN-48213',
  payment: 'Visa ending 4242',
  shipping: 0,
  status: 'Paid',
  tax: 9.62,
};

describe('ReceiptCard', () => {
  test('renders items, computed totals, status and payment', () => {
    const { container } = render(<ReceiptCard {...props} />);
    expect(screen.getByText('Fieldnote Supply Co.')).toBeTruthy();
    expect(screen.getByText('Order #FN-48213 · Oct 14, 2026')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-receipt-card__item')).toHaveLength(3);
    expect(screen.getByText('$36.00')).toBeTruthy();
    expect(screen.getByText('$119.50')).toBeTruthy();
    expect(screen.getByText('Free')).toBeTruthy();
    expect(screen.getByText('-$10.00')).toBeTruthy();
    expect(screen.getByText('$119.12')).toBeTruthy();
    expect(screen.getByText('Visa ending 4242')).toBeTruthy();
    expect((container.firstElementChild as HTMLElement).dataset.status).toBe('positive');
  });

  test('tints the status from its text and shows placeholders without items', () => {
    const { container } = render(<ReceiptCard merchant="Shop" status="Refunded" />);
    expect((container.firstElementChild as HTMLElement).dataset.status).toBe('negative');
    expect(container.querySelectorAll('.lobe-receipt-card__item')).toHaveLength(0);
  });

  test('metaSeparator joins the order line and the date', () => {
    render(<ReceiptCard {...props} metaSeparator=" / " />);
    expect(screen.getByText('Order #FN-48213 / Oct 14, 2026')).toBeTruthy();
  });

  test('statusRender draws the badge with the status and its tone', () => {
    const statusRender = vi.fn((status: string, tone: string) => <b data-tone={tone}>{status}</b>);
    const { container } = render(
      <ReceiptCard {...props} status="Refunded" statusRender={statusRender} />,
    );
    expect(statusRender).toHaveBeenCalledWith('Refunded', 'negative');
    expect((screen.getByText('Refunded') as HTMLElement).dataset.tone).toBe('negative');
    expect(container.querySelector('.lobe-tag')).toBeNull();
  });
});
