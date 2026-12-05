import { fireEvent, render, screen, within } from '@testing-library/react';

import Image from './Image';
import PreviewGroup from './PreviewGroup';
import { renderWithMotion } from './viewer/testUtils';

vi.mock('@/styles/css', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/styles/css')>();
  return {
    ...actual,
    createStaticStyles: vi.fn((fn: any) => {
      const result = fn({ css: () => '', cssVar: new Proxy({}, { get: () => '' }) });
      return new Proxy(result, { get: (_target, key) => String(key) });
    }),
  };
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Image', () => {
  it('renders an img with src, alt, and objectFit style', () => {
    render(<Image alt="cat" objectFit="contain" src="https://example.com/cat.png" />);

    const img = screen.getByAltText('cat') as HTMLImageElement;
    expect(img.tagName).toBe('IMG');
    expect(img.src).toBe('https://example.com/cat.png');
    expect(img.style.objectFit).toBe('contain');
  });

  it('applies width, height and size as CSS so they survive the stylesheet', () => {
    const { rerender } = render(<Image alt="cat" size={64} src="https://example.com/cat.png" />);

    const img = screen.getByAltText('cat') as HTMLImageElement;
    expect(img.style.width).toBe('64px');
    expect(img.style.height).toBe('64px');

    rerender(<Image alt="cat" height={48} src="https://example.com/cat.png" width={120} />);
    expect(img.style.width).toBe('120px');
    expect(img.style.height).toBe('48px');
  });

  it('leaves the sizing to the stylesheet when no dimensions are given', () => {
    render(<Image alt="cat" src="https://example.com/cat.png" />);

    const img = screen.getByAltText('cat') as HTMLImageElement;
    expect(img.style.width).toBe('');
    expect(img.style.height).toBe('');
  });

  it('lets styles.image override the resolved dimensions', () => {
    render(
      <Image
        alt="cat"
        size={64}
        src="https://example.com/cat.png"
        styles={{ image: { width: '100%' } }}
      />,
    );

    expect((screen.getByAltText('cat') as HTMLImageElement).style.width).toBe('100%');
  });

  it('swaps to the fallback image on error and resets when src changes', () => {
    const { rerender } = render(<Image alt="broken" src="https://example.com/broken.png" />);
    const img = screen.getByAltText('broken') as HTMLImageElement;

    fireEvent.error(img);
    expect(img.src.startsWith('data:image/svg+xml')).toBe(true);

    rerender(<Image alt="broken" src="https://example.com/fixed.png" />);
    expect(img.src).toBe('https://example.com/fixed.png');
  });

  it('renders a skeleton placeholder while loading and preserves the click handler', () => {
    const onClick = vi.fn();
    const { container } = render(
      <Image isLoading alt="cat" src="https://example.com/cat.png" onClick={onClick} />,
    );

    expect(screen.queryByAltText('cat')).toBeNull();

    fireEvent.click(container.firstElementChild as HTMLElement);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps the actions overlay visible only when alwaysShowActions is set', () => {
    const { rerender } = render(
      <Image actions={<span>action</span>} src="https://example.com/cat.png" />,
    );
    const hiddenNode = screen.getByText('action').parentElement as HTMLElement;
    expect(getComputedStyle(hiddenNode).opacity).toBe('0');
    expect(hiddenNode.className).toContain('actions-hidden');

    rerender(
      <Image alwaysShowActions actions={<span>action</span>} src="https://example.com/cat.png" />,
    );
    const visibleNode = screen.getByText('action').parentElement as HTMLElement;
    expect(getComputedStyle(visibleNode).opacity).not.toBe('0');
    expect(visibleNode.className).not.toContain('actions-hidden');
  });

  it('shows the zoom-in cursor only when preview is enabled', () => {
    const { rerender } = render(<Image alt="cat" src="https://example.com/cat.png" />);
    expect(getComputedStyle(screen.getByAltText('cat')).cursor).toBe('zoom-in');

    rerender(<Image alt="cat" preview={false} src="https://example.com/cat.png" />);
    expect(getComputedStyle(screen.getByAltText('cat')).cursor).not.toBe('zoom-in');
  });

  it('opens the viewer on the clicked image and reports the open state', async () => {
    const onOpenChange = vi.fn();
    renderWithMotion(
      <Image
        alt="cat"
        preview={{ onOpenChange, src: 'https://example.com/cat-full.png' }}
        src="https://example.com/cat.png"
      />,
    );

    fireEvent.click(screen.getByAltText('cat'));

    const dialog = await screen.findByRole('dialog');
    expect(dialog.getAttribute('aria-label')).toBe('cat');
    expect(within(dialog).getByAltText('cat').getAttribute('src')).toBe(
      'https://example.com/cat-full.png',
    );
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('does not open the viewer when preview is false', () => {
    renderWithMotion(<Image alt="cat" preview={false} src="https://example.com/cat.png" />);

    fireEvent.click(screen.getByAltText('cat'));

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('lets a per-image preview=false override an enabled group preview', () => {
    renderWithMotion(
      <PreviewGroup preview={{ maxScale: 4 }}>
        <Image alt="cat" preview={false} src="https://example.com/cat.png" />
      </PreviewGroup>,
    );

    expect(screen.getByAltText('cat').className).not.toContain('previewable');

    fireEvent.click(screen.getByAltText('cat'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('applies a group preview=false only to images that do not set their own', async () => {
    renderWithMotion(
      <PreviewGroup preview={false}>
        <Image alt="cat" src="https://example.com/cat.png" />
        <Image alt="dog" preview={{ maxScale: 4 }} src="https://example.com/dog.png" />
      </PreviewGroup>,
    );

    expect(getComputedStyle(screen.getByAltText('cat')).cursor).not.toBe('zoom-in');
    expect(getComputedStyle(screen.getByAltText('dog')).cursor).toBe('zoom-in');

    fireEvent.click(screen.getByAltText('cat'));
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(screen.getByAltText('dog'));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByAltText('dog')).toBeTruthy();
    expect(within(dialog).queryByAltText('cat')).toBeNull();
  });
});
