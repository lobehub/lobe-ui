import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Empty from '@/Empty';

afterEach(cleanup);

describe('Empty in A2uiScope', () => {
  test('renders the inbox icon in a well, title, description and a primary action button', () => {
    const onClick = vi.fn();
    const { container } = render(
      <A2uiScope>
        <Empty
          action={{ label: 'Create invoice', onClick }}
          description="Invoices appear here once your first billing cycle closes."
          title="No invoices yet"
        />
      </A2uiScope>,
    );

    const cover = container.querySelector('.lobe-empty__cover')!;
    expect(cover.querySelector('.lucide-inbox')).not.toBeNull();
    expect(cover.querySelector('svg')!.getAttribute('width')).toBe('18');
    expect(screen.getByText('No invoices yet')).toBeTruthy();
    expect(
      screen.getByText('Invoices appear here once your first billing cycle closes.'),
    ).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Create invoice' });
    expect(button.classList.contains('lobe-button')).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('an emoji cover is not drawn in the icon well', () => {
    const { container } = render(
      <A2uiScope>
        <Empty emoji="📭" title="Empty" />
        <Empty title="Icon" />
      </A2uiScope>,
    );
    const [emoji, icon] = [...container.querySelectorAll('.lobe-empty__cover')];
    expect(emoji.className).toBe('lobe-empty__cover');
    expect(icon.className.split(' ').length).toBeGreaterThan(1);
  });
});
