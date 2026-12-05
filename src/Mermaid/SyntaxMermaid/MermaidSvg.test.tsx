import { fireEvent, screen } from '@testing-library/react';

import { renderWithMotion } from '@/Image/viewer/testUtils';

import MermaidSvg from './MermaidSvg';

const SVG = '<svg viewBox="0 0 10 10" style="--pele-bg: rgb(1, 2, 3)"></svg>';

beforeEach(() => {
  vi.stubGlobal('URL', { ...URL, createObjectURL: () => 'blob:mermaid', revokeObjectURL: vi.fn() });
});

afterEach(() => vi.unstubAllGlobals());

describe('MermaidSvg', () => {
  it('opens the image viewer on a standalone copy of the diagram', async () => {
    const { container } = renderWithMotion(<MermaidSvg svg={SVG} />);

    fireEvent.click(container.querySelector('svg')!.parentElement!);

    const dialog = await screen.findByRole('dialog');
    expect(dialog.querySelector('.lobe-image-viewer-image')?.getAttribute('src')).toBe(
      'blob:mermaid',
    );
  });
});
