import { cleanup, render } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import ImageGallery from '@/ImageGallery';

afterEach(cleanup);

const images = ['Shibuya', 'Shinjuku', 'Akihabara'].map((caption, i) => ({
  caption,
  url: `https://example.com/${i}.jpg`,
}));

describe('ImageGallery in A2uiScope', () => {
  test('lays captions over the images and restyles the tiles', () => {
    const { container: plain } = render(<ImageGallery images={images} />);
    const plainItem = plain.querySelector('.lobe-image-gallery__item')!.className;
    cleanup();
    const { container } = render(
      <A2uiScope>
        <ImageGallery images={images} />
      </A2uiScope>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.captionPlacement).toBe('overlay');
    const item = container.querySelector('.lobe-image-gallery__item')!;
    expect(item.className).not.toBe(plainItem);
    expect(item.querySelector('.lobe-image-gallery__caption')).not.toBeNull();
  });
});
