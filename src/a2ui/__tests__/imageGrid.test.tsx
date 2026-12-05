import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import ImageGrid from '@/ImageGrid';

afterEach(cleanup);

const images = [{ caption: 'Shibuya', url: 'https://example.com/0.jpg' }];

describe('ImageGrid in A2uiScope', () => {
  test('flat images with a muted caption', () => {
    render(<ImageGrid images={images} />);
    const plainCaption = screen.getByText('Shibuya').className;
    cleanup();
    const { container } = render(
      <A2uiScope>
        <ImageGrid images={images} />
      </A2uiScope>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.variant).toBe('borderless');
    expect(screen.getByText('Shibuya').className).not.toBe(plainCaption);
  });
});
