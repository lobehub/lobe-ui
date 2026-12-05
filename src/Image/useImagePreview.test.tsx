import { fireEvent, screen, within } from '@testing-library/react';
import { useRef } from 'react';

import { useImagePreview } from './useImagePreview';
import { renderWithMotion } from './viewer/testUtils';

const Harness = ({ src }: { src?: string }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const { open, outlet } = useImagePreview(imgRef, { src });
  return (
    <>
      <img alt="doc" ref={imgRef} src="https://example.com/thumb.png" />
      <button type="button" onClick={open}>
        zoom
      </button>
      {outlet}
    </>
  );
};

describe('useImagePreview', () => {
  it('opens the viewer on the referenced img, showing the preview source', async () => {
    renderWithMotion(<Harness src="https://example.com/full.png" />);
    fireEvent.click(screen.getByText('zoom'));

    const dialog = await screen.findByRole('dialog');
    expect(dialog.getAttribute('aria-label')).toBe('doc');
    expect(within(dialog).getByAltText('doc').getAttribute('src')).toBe(
      'https://example.com/full.png',
    );
  });

  it('does nothing when the ref has no element yet', () => {
    const NoImg = () => {
      const imgRef = useRef<HTMLImageElement>(null);
      const { open, outlet } = useImagePreview(imgRef);
      return (
        <>
          <button type="button" onClick={open}>
            zoom
          </button>
          {outlet}
        </>
      );
    };
    renderWithMotion(<NoImg />);
    fireEvent.click(screen.getByText('zoom'));

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
