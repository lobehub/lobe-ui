import { render, screen } from '@testing-library/react';

import ImageGallery from './ImageGallery';

const images = ['Shibuya', 'Shinjuku', 'Akihabara', 'Kyoto', 'Golden Gai', 'Tokyo Tower'].map(
  (caption, i) => ({ caption, url: `https://example.com/${i}.jpg` }),
);

describe('ImageGallery', () => {
  test('renders captioned images in the given columns', () => {
    const { container } = render(<ImageGallery columns={3} images={images} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.gridTemplateColumns).toBe('repeat(3, minmax(0, 1fr))');
    expect(container.querySelectorAll('img')).toHaveLength(6);
    expect(screen.getByAltText('Kyoto')).toBeTruthy();
    expect(screen.getByText('Tokyo Tower')).toBeTruthy();
  });

  test('clamps columns to 2..4', () => {
    const { container } = render(<ImageGallery columns={9} images={images} />);
    expect((container.firstElementChild as HTMLElement).style.gridTemplateColumns).toBe(
      'repeat(4, minmax(0, 1fr))',
    );
  });

  test('captions go under the tile, or over the image with captionPlacement="overlay"', () => {
    const { container, rerender } = render(<ImageGallery images={images} />);
    const root = container.firstElementChild as HTMLElement;
    const captionParent = () =>
      container.querySelector('.lobe-image-gallery__caption')!.parentElement!;
    expect(root.dataset.captionPlacement).toBe('below');
    expect(captionParent().tagName).toBe('FIGURE');
    rerender(<ImageGallery captionPlacement="overlay" images={images} />);
    expect(root.dataset.captionPlacement).toBe('overlay');
    expect(captionParent().className).toContain('lobe-image-gallery__item');
  });
});
