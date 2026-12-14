import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { motion } from 'motion/react';
import { type ReactNode } from 'react';

import ConfigProvider from '@/ConfigProvider';

import Avatar from '../Avatar';
import AvatarGroup from '../AvatarGroup';

const renderWithProvider = (children: ReactNode) =>
  render(<ConfigProvider motion={motion}>{children}</ConfigProvider>);

describe('Avatar', () => {
  afterEach(cleanup);

  test('renders sliced uppercase text avatars', () => {
    const { container } = renderWithProvider(<Avatar avatar="lobehub" fallbackVariant="text" />);

    expect(screen.getByText('LO')).toBeTruthy();
    expect(getComputedStyle(container.firstChild as HTMLElement).fontSize).toBe('24px');
  });

  test('renders empty text when avatar and title are missing', () => {
    const { container } = renderWithProvider(<Avatar />);

    expect(container.textContent).toBe('');
  });

  test('keeps the full text when sliceText is false', () => {
    renderWithProvider(<Avatar avatar="chat" fallbackVariant="text" sliceText={false} />);

    expect(screen.getByText('CHAT')).toBeTruthy();
  });

  test('uses title as fallback text for image avatars', () => {
    renderWithProvider(<Avatar avatar="/lobe.png" title="LB" />);

    expect(screen.getByRole('img', { name: 'LB' })).toBeTruthy();
    expect(screen.queryByText('LB')).toBeNull();
  });

  test('falls back to the generated avatar when the image fails to load', async () => {
    const { container } = renderWithProvider(<Avatar avatar="/broken.png" title="LB" />);

    fireEvent.error(screen.getByRole('img', { name: 'LB' }));

    await waitFor(() => expect(container.querySelector('svg.lobe-avatar__fallback')).toBeTruthy());
    expect(screen.queryByText('LB')).toBeNull();
  });

  test('falls back to text when the image fails and fallbackVariant is text', async () => {
    renderWithProvider(<Avatar avatar="/broken.png" fallbackVariant="text" title="LB" />);

    fireEvent.error(screen.getByRole('img', { name: 'LB' }));

    await waitFor(() => expect(screen.getByText('LB')).toBeTruthy());
  });

  test('renders a marble fallback seeded by title by default', () => {
    const { container } = renderWithProvider(<Avatar title="LobeHub" />);
    const svg = container.querySelector<SVGElement>('svg.lobe-avatar__fallback');

    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('aria-label')).toBe('LobeHub');
    expect(svg!.getAttribute('width')).toBe('100%');
    expect(screen.queryByText('LO')).toBeNull();
  });

  test('is deterministic for the same seed and differs between seeds', () => {
    const render1 = renderWithProvider(<Avatar fallbackVariant="beam" title="Arvin" />);
    const a = render1.container.querySelector('svg')!.innerHTML;
    cleanup();
    const render2 = renderWithProvider(<Avatar fallbackVariant="beam" title="Arvin" />);
    const b = render2.container.querySelector('svg')!.innerHTML;
    cleanup();
    const render3 = renderWithProvider(<Avatar fallbackVariant="beam" title="Canis" />);
    const c = render3.container.querySelector('svg')!.innerHTML;

    const strip = (html: string) => html.replaceAll(/_r_[\w]+_|:r[\w]+:|«r[\w]+»/g, '');
    expect(strip(a)).toBe(strip(b));
    expect(strip(a)).not.toBe(strip(c));
  });

  test.each(['marble', 'beam', 'pixel', 'sunset', 'ring', 'bauhaus'] as const)(
    'renders the %s fallback variant',
    (variant) => {
      const { container } = renderWithProvider(<Avatar fallbackVariant={variant} title="Lobe" />);

      expect(container.querySelector('svg.lobe-avatar__fallback')).toBeTruthy();
    },
  );

  test('uses custom fallbackColors', () => {
    const { container } = renderWithProvider(
      <Avatar fallbackColors={['#123456']} fallbackVariant="pixel" title="Lobe" />,
    );

    expect(container.querySelector('svg')!.innerHTML.toLowerCase()).toContain('#123456');
  });

  test('keeps initials when fallbackVariant is text', () => {
    renderWithProvider(<Avatar fallbackVariant="text" title="lobehub" />);

    expect(screen.getByText('LO')).toBeTruthy();
  });

  test('initials renders the first and last initial on a palette picked by the name', () => {
    const { container, rerender } = renderWithProvider(
      <Avatar fallbackVariant="initials" title="Maya Okafor" />,
    );
    const root = container.firstChild as HTMLElement;

    expect(root.textContent).toBe('MO');
    expect(container.querySelector('svg')).toBeNull();
    expect(root.style.backgroundColor).toMatch(/^var\(--lobe-\w+-3\)$/);
    expect(root.style.color).toMatch(/^var\(--lobe-\w+-11\)$/);

    rerender(
      <ConfigProvider motion={motion}>
        <Avatar background="#123456" fallbackVariant="initials" title="Maya Okafor" />
      </ConfigProvider>,
    );
    expect(root.style.backgroundColor).toBe('rgb(18, 52, 86)');
  });

  test('treats a plain text avatar as a name and renders marble by default', () => {
    const { container } = renderWithProvider(<Avatar avatar="Lobe" />);
    const svg = container.querySelector<SVGElement>('svg.lobe-avatar__fallback');

    expect(svg).toBeTruthy();
    expect(screen.queryByText('LO')).toBeNull();
  });

  test('seeds by title before the avatar string', () => {
    const a = renderWithProvider(<Avatar avatar="AB" title="Same" />).container.querySelector(
      'svg',
    )!.innerHTML;
    cleanup();
    const b = renderWithProvider(<Avatar avatar="CD" title="Same" />).container.querySelector(
      'svg',
    )!.innerHTML;
    const strip = (html: string) => html.replaceAll(/_r_[\w]+_|:r[\w]+:|«r[\w]+»/g, '');

    expect(strip(a)).toBe(strip(b));
  });

  test('keeps sunset gradient references valid for names with spaces', () => {
    const { container } = renderWithProvider(<Avatar fallbackVariant="sunset" title="Arvin Xu" />);
    const fill = container.querySelector('path')!.getAttribute('fill')!;

    expect(fill).toMatch(/^url\(#[^\s)]+\)$/);
    expect(container.querySelector(fill.slice(4, -1))).toBeTruthy();
  });

  test('uses the default palette', () => {
    const { container } = renderWithProvider(<Avatar fallbackVariant="pixel" title="Lobe" />);
    const html = container.querySelector('svg')!.innerHTML.toLowerCase();

    expect(
      ['#383838', '#7858f9', '#f8f7bf', '#ffdd1f', '#f88c13'].some((c) => html.includes(c)),
    ).toBe(true);
  });

  test('never replaces emoji avatars', () => {
    const { container } = renderWithProvider(<Avatar avatar="😀" title="Something" />);

    expect(container.querySelector('svg.lobe-avatar__fallback')).toBeNull();
  });

  test('resolves emoji through FluentEmoji', () => {
    renderWithProvider(<Avatar avatar="😀" />);

    expect(screen.getByRole('img', { name: '😀' })).toBeTruthy();
  });

  test('renders a custom React node avatar as-is', () => {
    renderWithProvider(<Avatar avatar={<span>custom</span>} />);

    expect(screen.getByText('custom')).toBeTruthy();
  });

  test('shows the loading overlay while loading', () => {
    const { container } = renderWithProvider(
      <Avatar loading avatar="X" classNames={{ loading: 'avatar-loading' }} />,
    );

    const overlay = container.querySelector<HTMLElement>('.avatar-loading');
    expect(overlay).toBeTruthy();
    expect(getComputedStyle(overlay!).position).toBe('absolute');
    expect(overlay!.querySelector('svg')).toBeTruthy();
  });

  test('applies circle radius and bordered ring', () => {
    const { container } = renderWithProvider(<Avatar bordered avatar="A" shape="circle" />);
    const root = container.firstChild as HTMLElement;

    expect(getComputedStyle(root).borderRadius).toBe('50%');
    expect(root.style.boxShadow).toContain('0 0 0 2px');
    expect(root.style.boxShadow).toContain('0 0 0 4px');
  });

  test('applies a small square radius below 24px', () => {
    const { container } = renderWithProvider(<Avatar avatar="A" size={20} />);

    expect((container.firstChild as HTMLElement).style.borderRadius).toBe('33%');
  });

  test('shows a pointer cursor when clickable', () => {
    const onClick = vi.fn();
    const { container } = renderWithProvider(<Avatar avatar="A" onClick={onClick} />);
    const root = container.firstChild as HTMLElement;

    expect(getComputedStyle(root).cursor).toBe('pointer');

    fireEvent.click(root);

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('AvatarGroup', () => {
  const items = [
    { avatar: 'Lo', key: 'a' },
    { avatar: 'Ch', key: 'b' },
    { avatar: 'Ai', key: 'c' },
    { avatar: 'Ag', key: 'd' },
    { avatar: 'Ui', key: 'e' },
  ];

  afterEach(cleanup);

  test('renders generated avatars for text items by default', () => {
    const { container } = renderWithProvider(<AvatarGroup items={items} max={3} />);

    expect(container.querySelectorAll('svg.lobe-avatar__fallback').length).toBe(3);
    expect(screen.getByText('+2')).toBeTruthy();
  });

  test('renders every item without max', () => {
    renderWithProvider(<AvatarGroup fallbackVariant="text" items={items} />);

    expect(screen.getByText('LO')).toBeTruthy();
    expect(screen.getByText('UI')).toBeTruthy();
    expect(screen.queryByText('+2')).toBeNull();
  });

  test('slices items to max and shows the count', () => {
    renderWithProvider(<AvatarGroup fallbackVariant="text" items={items} max={3} />);

    expect(screen.getByText('LO')).toBeTruthy();
    expect(screen.getByText('CH')).toBeTruthy();
    expect(screen.getByText('AI')).toBeTruthy();
    expect(screen.queryByText('AG')).toBeNull();
    expect(screen.getByText('+2')).toBeTruthy();
  });

  test('reports clicks with item and key', () => {
    const onClick = vi.fn();

    renderWithProvider(
      <AvatarGroup fallbackVariant="text" items={items.slice(0, 1)} onClick={onClick} />,
    );

    fireEvent.click(screen.getByText('LO'));

    expect(onClick).toHaveBeenCalledWith({ item: items[0], key: 'a' });
  });

  test('draws a ring in the item ringColor outside the separator border', () => {
    const { container } = renderWithProvider(
      <AvatarGroup
        items={[
          { avatar: 'Lo', key: 'a', ringColor: '#4f7cff' },
          { avatar: 'Ch', key: 'b' },
        ]}
      />,
    );
    const [ringed, plain] = (container.firstChild as HTMLElement).children as unknown as [
      HTMLElement,
      HTMLElement,
    ];

    expect(ringed.style.boxShadow).toBe('0 0 0 2px #4f7cff');
    expect(plain.style.boxShadow).toBe('');
  });

  test('lets an item style override the ring', () => {
    const { container } = renderWithProvider(
      <AvatarGroup
        items={[{ avatar: 'Lo', key: 'a', ringColor: '#4f7cff', style: { boxShadow: 'none' } }]}
      />,
    );

    expect(((container.firstChild as HTMLElement).firstChild as HTMLElement).style.boxShadow).toBe(
      'none',
    );
  });

  test('clickable items are buttons named by their label, pressed when marked, and work from the keyboard', () => {
    const onClick = vi.fn();
    renderWithProvider(
      <AvatarGroup
        fallbackVariant="text"
        items={[
          { avatar: 'Lo', key: 'a', label: 'Follow Lin', pressed: true },
          { avatar: 'Ch', key: 'b', label: 'Follow Sora' },
        ]}
        onClick={onClick}
      />,
    );
    const lin = screen.getByRole('button', { name: 'Follow Lin' });
    const sora = screen.getByRole('button', { name: 'Follow Sora' });

    expect(lin.getAttribute('aria-pressed')).toBe('true');
    expect(lin.getAttribute('title')).toBe('Follow Lin');
    expect(lin.tabIndex).toBe(0);
    expect(sora.getAttribute('aria-pressed')).toBe('false');

    fireEvent.keyDown(sora, { key: 'Enter' });
    fireEvent.keyDown(lin, { key: ' ' });

    expect(onClick.mock.calls.map(([{ key }]) => key)).toEqual(['b', 'a']);
  });

  test('items without a click handler stay plain, and a disabled item ignores clicks', () => {
    const onClick = vi.fn();
    const { rerender } = renderWithProvider(
      <AvatarGroup fallbackVariant="text" items={[{ avatar: 'Lo', key: 'a', label: 'Lin' }]} />,
    );

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByLabelText('Lin').getAttribute('aria-pressed')).toBeNull();

    rerender(
      <ConfigProvider motion={motion}>
        <AvatarGroup
          fallbackVariant="text"
          items={[{ avatar: 'Lo', key: 'a', label: 'Lin', disabled: true }]}
          onClick={onClick}
        />
      </ConfigProvider>,
    );
    const lin = screen.getByLabelText('Lin');
    fireEvent.click(lin);
    fireEvent.keyDown(lin, { key: 'Enter' });

    expect(screen.queryByRole('button')).toBeNull();
    expect(lin.getAttribute('aria-disabled')).toBe('true');
    expect(onClick).not.toHaveBeenCalled();
  });

  test('a badge sits outside the clipped avatar, above its neighbours', () => {
    const { container } = renderWithProvider(
      <AvatarGroup
        fallbackVariant="text"
        size={24}
        items={[
          { avatar: 'Lo', key: 'a', badge: <span data-testid="badge">v1.2</span>, label: 'Lin' },
          { avatar: 'Ch', key: 'b' },
        ]}
      />,
    );
    const [first, second] = (container.firstChild as HTMLElement).children as unknown as [
      HTMLElement,
      HTMLElement,
    ];
    const badge = screen.getByTestId('badge');

    expect(first.classList.contains('lobe-avatar-group__item')).toBe(true);
    expect(screen.getByLabelText('Lin').contains(badge)).toBe(false);
    expect(first.contains(badge)).toBe(true);
    expect(Number(first.style.zIndex)).toBeGreaterThan(Number(second.style.zIndex));
    expect(second.style.marginInlineStart).toBe('-6px');
  });

  test('the count names the people it hides', () => {
    renderWithProvider(
      <AvatarGroup
        fallbackVariant="text"
        max={1}
        items={[
          { avatar: 'Lo', key: 'a', label: 'Lin' },
          { avatar: 'Ch', key: 'b', label: 'Sora' },
          { avatar: 'Ai', key: 'c', title: 'Maya' },
        ]}
      />,
    );
    const count = screen.getByText('+2').closest('.lobe-avatar-group__count') as HTMLElement;

    expect(count.getAttribute('title')).toBe('Sora, Maya');
    expect(count.getAttribute('aria-label')).toBe('Sora, Maya');
  });

  test('the count names hidden people by title before an action label', () => {
    renderWithProvider(
      <AvatarGroup
        fallbackVariant="text"
        max={1}
        items={[
          { avatar: 'Lo', key: 'a', label: 'Follow Lin', title: 'Lin' },
          { avatar: 'Ch', key: 'b', label: 'Follow Sora', title: 'Sora' },
          { avatar: 'Ai', key: 'c', label: 'Maya' },
        ]}
      />,
    );
    const count = screen.getByText('+2').closest('.lobe-avatar-group__count') as HTMLElement;

    expect(count.getAttribute('title')).toBe('Sora, Maya');
  });

  test('label is shown after the stack', () => {
    const { container } = renderWithProvider(
      <AvatarGroup items={items} label="5 reviewers" max={2} />,
    );
    const label = screen.getByText('5 reviewers');

    expect(label.className).toContain('lobe-avatar-group__label');
    expect((container.firstChild as HTMLElement).lastElementChild).toBe(label);
  });

  test('reverses stacking order with zIndexReverse', () => {
    const { container } = renderWithProvider(<AvatarGroup zIndexReverse items={items} size={48} />);
    const avatars = (container.firstChild as HTMLElement).children;

    expect(avatars.length).toBe(items.length);
    expect((avatars[0] as HTMLElement).style.zIndex).toBe(String(items.length));
    expect((avatars[1] as HTMLElement).style.zIndex).toBe(String(items.length - 1));
  });
});
