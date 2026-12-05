import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import EntityCard from './EntityCard';

const props = {
  badge: { color: 'success' as const, label: 'In stock' },
  description: 'A light pack.',
  meta: '$89',
  rating: 4.6,
  ratingCount: 312,
  subtitle: 'Backpacks',
  title: 'Trailhead Daypack 22L',
};

describe('EntityCard', () => {
  afterEach(cleanup);

  test('renders every part in the default variant', () => {
    const { container } = render(<EntityCard {...props} image="https://example.com/a.png" />);
    const root = container.firstElementChild as HTMLElement;
    expect(screen.getByText('Trailhead Daypack 22L')).toBeTruthy();
    expect(screen.getByText('In stock')).toBeTruthy();
    expect(screen.getByRole('img', { name: '4.6 out of 5' })).toBeTruthy();
    expect(screen.getByText('(312)')).toBeTruthy();
    expect(screen.getByText('$89')).toBeTruthy();
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('Trailhead Daypack 22L');
    expect(root.getAttribute('role')).toBeNull();
  });

  test('badgeRender and actionRender draw the badge and at most three actions', () => {
    const onAction = vi.fn();
    const { container } = render(
      <EntityCard
        {...props}
        badgeRender={({ color, label }) => <i data-color={color}>{label}</i>}
        actionRender={(action, { onClick, variant }) => (
          <button className="custom-action" data-kind={variant} type="button" onClick={onClick}>
            {action.label}
          </button>
        )}
        actions={[
          { label: 'One', variant: 'solid' },
          { label: 'Two' },
          { label: 'Three' },
          { label: 'Four' },
        ]}
        onAction={onAction}
      />,
    );
    expect((screen.getByText('In stock') as HTMLElement).dataset.color).toBe('success');
    expect(container.querySelectorAll('.lobe-entity-card__stars svg[data-filled]')).toHaveLength(5);
    const buttons = container.querySelectorAll<HTMLElement>('.custom-action');
    expect([...buttons].map((b) => b.dataset.kind)).toEqual(['solid', 'outline', 'outline']);
    expect(container.querySelectorAll('.lobe-entity-card__action')).toHaveLength(0);
    fireEvent.click(buttons[1]);
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ label: 'Two' }), 1);
  });

  test('badgeRender gets the default colour and leaves a node badge alone', () => {
    const badgeRender = vi.fn(({ label }) => <i>{label}</i>);
    const { rerender } = render(
      <EntityCard badge={{ label: 'New' }} badgeRender={badgeRender} title="A" />,
    );
    expect(badgeRender).toHaveBeenCalledWith({ color: 'default', label: 'New' });
    rerender(<EntityCard badge={<b>Node</b>} badgeRender={badgeRender} title="A" />);
    expect(badgeRender).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Node').tagName).toBe('B');
  });

  test('href or onClick makes the card a link-like control', () => {
    const onClick = vi.fn();
    const { container } = render(
      <EntityCard layout="horizontal" title="Tartine" onClick={onClick} />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute('role')).toBe('link');
    expect(root.dataset.layout).toBe('horizontal');
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.click(root);
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
