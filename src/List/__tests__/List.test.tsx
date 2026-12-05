import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import List from '../List';
import type { ListItem } from '../type';

const items: ListItem[] = [
  { key: 'info', label: 'Assistant info' },
  { key: 'role', label: 'Role' },
  { type: 'divider' },
  { danger: true, key: 'logout', label: 'Log out' },
];

describe('List', () => {
  afterEach(cleanup);

  test('renders rows as buttons and dividers as separators', () => {
    render(<List items={items} />);

    expect(screen.getByRole('list')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('separator')).toBeTruthy();
  });

  test.each([false, true])('row slots target the outer li when compact=%s', (compact) => {
    const { container } = render(
      <List
        classNames={{ item: 'custom-item', row: 'custom-row' }}
        compact={compact}
        styles={{ item: { marginInline: 8 }, row: { marginInline: 4 } }}
        items={[
          {
            actions: <span>Actions</span>,
            key: 'button',
            label: 'Button',
            style: { marginInline: 12 },
          },
          { href: '/docs', key: 'link', label: 'Link' },
          { disabled: true, key: 'disabled', label: 'Disabled' },
          { type: 'divider' },
        ]}
      />,
    );

    const rows = container.querySelectorAll<HTMLLIElement>('li:not([role="separator"])');
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.classList.contains('lobe-list__row')).toBe(true);
      expect(row.classList.contains('custom-row')).toBe(true);
      expect(row.style.marginInline).toBe('4px');
      expect(row.querySelector('.custom-row')).toBeNull();
    }
    for (const name of ['Button', 'Link', 'Disabled']) {
      const control = screen.getByRole(name === 'Link' ? 'link' : 'button', { name });
      expect(control.classList.contains('custom-item')).toBe(true);
      expect(control.style.marginInline).toBe(name === 'Button' ? '12px' : '8px');
    }
    expect(screen.getByRole('separator').classList.contains('custom-row')).toBe(false);
    expect(screen.getByRole('separator').getAttribute('style')).toBeNull();
    expect(screen.getByText('Actions').closest('li')).toBe(rows[0]);
    expect(screen.getByRole('list').classList.contains('custom-row')).toBe(false);
  });

  test('selectable + uncontrolled: click marks the row current and reports it', () => {
    const onActiveChange = vi.fn();
    render(<List selectable items={items} onActiveChange={onActiveChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Role' }));

    expect(screen.getByRole('button', { name: 'Role' }).getAttribute('aria-current')).toBe('true');
    expect(onActiveChange).toHaveBeenCalledWith('role');
  });

  test('not selectable: click does not mark the row current', () => {
    render(<List items={items} />);

    fireEvent.click(screen.getByRole('button', { name: 'Role' }));

    expect(screen.getByRole('button', { name: 'Role' }).getAttribute('aria-current')).toBeNull();
  });

  test('controlled activeKey ignores clicks until the parent updates it', () => {
    render(<List selectable activeKey="info" items={items} />);

    fireEvent.click(screen.getByRole('button', { name: 'Role' }));

    expect(
      screen.getByRole('button', { name: 'Assistant info' }).getAttribute('aria-current'),
    ).toBe('true');
    expect(screen.getByRole('button', { name: 'Role' }).getAttribute('aria-current')).toBeNull();
  });

  test('activeKey={null} renders nothing active', () => {
    const { container } = render(
      <List selectable activeKey={null} defaultActiveKey="info" items={items} />,
    );

    expect(container.querySelector('[aria-current]')).toBeNull();
  });

  test('numeric key 0 can be active', () => {
    render(
      <List
        activeKey={0}
        items={[
          { key: 0, label: 'Zero' },
          { key: 1, label: 'One' },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: 'Zero' }).getAttribute('aria-current')).toBe('true');
  });

  test('onClick receives key, item and domEvent; item onClick fires first', () => {
    const calls: string[] = [];
    const onClick = vi.fn((_info: unknown) => calls.push('list'));
    render(
      <List
        items={[{ key: 'a', label: 'A', onClick: () => calls.push('item') }]}
        onClick={onClick}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'A' }));

    expect(calls).toEqual(['item', 'list']);
    const info = onClick.mock.calls[0][0] as unknown as {
      domEvent: unknown;
      item: { label: string };
      key: string;
    };
    expect(info.key).toBe('a');
    expect(info.item.label).toBe('A');
    expect(info.domEvent).toBeTruthy();
  });

  test('disabled rows fire nothing and are not selected', () => {
    const onClick = vi.fn();
    render(
      <List selectable items={[{ disabled: true, key: 'd', label: 'D' }]} onClick={onClick} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'D' }));

    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'D' }).getAttribute('aria-current')).toBeNull();
  });

  test('clicks inside actions do not select the row or fire onClick', () => {
    const onClick = vi.fn();
    const onRemove = vi.fn();
    render(
      <List
        selectable
        items={[
          {
            actions: (
              <button type="button" onClick={onRemove}>
                Remove
              </button>
            ),
            key: 'm',
            label: 'Member',
          },
        ]}
        onClick={onClick}
      />,
    );

    fireEvent.click(screen.getByRole('button', { hidden: true, name: 'Remove' }));

    expect(onRemove).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Member' }).getAttribute('aria-current')).toBeNull();
  });

  test('href rows render links with aria-current="page" when active', () => {
    render(<List activeKey="docs" items={[{ href: '/docs', key: 'docs', label: 'Docs' }]} />);

    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.getAttribute('aria-current')).toBe('page');
  });

  test('avatar wins over icon; description renders under the label', () => {
    render(
      <List
        items={[
          {
            avatar: <span>AV</span>,
            description: 'Writes long-form',
            icon: () => <svg data-testid="icon" />,
            key: 'w',
            label: 'Writer',
          },
        ]}
      />,
    );

    expect(screen.getByText('AV')).toBeTruthy();
    expect(screen.queryByTestId('icon')).toBeNull();
    expect(screen.getByText('Writes long-form')).toBeTruthy();
  });

  test('marker="number" renders an ol from start without the list role', () => {
    const { container } = render(<List items={['A', 'B']} marker="number" start={4} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('OL');
    expect(root.getAttribute('start')).toBe('4');
    expect(root.getAttribute('role')).toBeNull();
  });

  test('horizontal lists keep the list role even with bullets', () => {
    const { container } = render(<List direction="horizontal" items={['A']} marker="bullet" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('UL');
    expect(root.getAttribute('role')).toBe('list');
    expect(root.dataset.direction).toBe('horizontal');
  });

  test('interactive={false} renders rows as plain content', () => {
    const onClick = vi.fn();
    const { container } = render(
      <List
        interactive={false}
        items={['A', { href: '/x', key: 'x', label: 'X' }]}
        onClick={onClick}
      />,
    );
    expect(container.querySelector('button')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
    expect(container.querySelectorAll('.lobe-list__item')).toHaveLength(2);
  });

  test('interactive="auto" makes only clickable rows buttons or links', () => {
    const { container } = render(
      <List
        interactive="auto"
        items={[
          { key: 'plain', label: 'Plain' },
          { key: 'click', label: 'Click', onClick: () => {} },
          { href: '/docs', key: 'link', label: 'Link' },
          { disabled: true, key: 'off', label: 'Off', onClick: () => {} },
        ]}
      />,
    );
    expect(container.querySelectorAll('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Click' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Link' })).toBeTruthy();
    expect(screen.getByText('Off').closest('[aria-disabled]')?.tagName).toBe('SPAN');
  });

  test('extraPlacement="label" puts extra on the label line, above the description', () => {
    const { container } = render(
      <List
        extraPlacement="label"
        items={[{ description: 'Desc', key: 'a', label: 'Seats', value: '24' }]}
      />,
    );
    const head = container.querySelector('.lobe-list__head')!;
    expect(head.textContent).toBe('Seats24');
    expect(screen.getByText('Desc').previousElementSibling).toBe(head);
  });

  test('extraRender replaces the extra and knows whether the row is interactive', () => {
    const extraRender = vi.fn(({ interactive, item }) => (interactive ? null : item.value));
    render(
      <List
        extraRender={extraRender}
        interactive="auto"
        items={[
          { key: 'a', label: 'A', value: 'shown' },
          { key: 'b', label: 'B', onClick: () => {}, value: 'hidden' },
        ]}
      />,
    );
    expect(screen.getByText('shown').className).toContain('lobe-list__extra');
    expect(screen.queryByText('hidden')).toBeNull();
    expect(extraRender).toHaveBeenCalledWith(expect.objectContaining({ interactive: true }));
  });

  test('item marker fills the leading column and markerSize sets its width', () => {
    render(
      <List
        maxMarkerSize={24}
        items={[
          { key: 'a', label: 'A', marker: '1', markerSize: 32 },
          { key: 'b', label: 'B', marker: '2' },
        ]}
      />,
    );
    const first = screen.getByText('1');
    expect(first.className).toContain('lobe-list__marker');
    expect(first.getAttribute('aria-hidden')).toBe('true');
    expect(first.style.minWidth).toBe('32px');
    expect(screen.getByText('2').style.minWidth).toBe('24px');
  });

  test('item children are wrapped in the children part', () => {
    render(
      <List
        classNames={{ children: 'kids' }}
        items={[{ children: <b>Badge</b>, key: 'a', label: 'A' }]}
      />,
    );
    expect(screen.getByText('Badge').parentElement?.className).toContain('lobe-list__children');
    expect(screen.getByText('Badge').parentElement?.className).toContain('kids');
  });

  test('connector="solid" is exposed on the root', () => {
    const { container } = render(<List connector="solid" items={['A']} />);
    expect((container.firstElementChild as HTMLElement).dataset.connector).toBe('solid');
  });

  test('sets the displayName', () => {
    expect(List.displayName).toBe('List');
  });
});
