import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { motionValue } from 'motion/react';

import imageMessages from '@/i18n/resources/en/image';

import { renderWithMotion } from './testUtils';
import Toolbar, { type ToolbarProps } from './Toolbar';

const toastMock = vi.hoisted(() => ({
  error: vi.fn(),
  success: vi.fn(),
}));

vi.mock('@/Toast', () => ({
  ToastHost: () => null,
  toast: toastMock,
}));

const getToolbar = () => document.querySelector('.lobe-image-viewer-toolbar') as HTMLElement;
const getToolbarButtons = () =>
  Array.from(getToolbar().querySelectorAll<HTMLElement>('button, [role="button"]'));
const iconClassOf = (button: HTMLElement) =>
  button.querySelector('svg')?.getAttribute('class') ?? '';

const mount = (props: Partial<ToolbarProps> = {}) => {
  const merged: ToolbarProps = {
    canZoomIn: true,
    canZoomOut: false,
    fitRect: { height: 300, width: 400, x: 0, y: 0 },
    flipHorizontal: vi.fn(),
    flipVertical: vi.fn(),
    natural: { height: 300, width: 400 },
    rotateLeft: vi.fn(),
    rotateRight: vi.fn(),
    rotation: 0,
    scale: motionValue(1),
    source: 'https://example.com/cat.png',
    toggleActualSize: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    ...props,
  };
  renderWithMotion(<Toolbar {...merged} />);
  return merged;
};

beforeEach(() => {
  toastMock.success.mockClear();
  toastMock.error.mockClear();
});

const getPercentage = () => {
  const node = Array.from(getToolbar().querySelectorAll<HTMLElement>('*')).find(
    (element) => element.children.length === 0 && /^\d+%$/.test(element.textContent ?? ''),
  );
  if (!node) throw new Error('no percentage readout in the toolbar');
  return node;
};

const getActualSizeToggle = () => {
  const node = getToolbar().querySelector<HTMLElement>('[data-actual-size]');
  if (!node) throw new Error('no actual-size toggle in the toolbar');
  return node;
};

const toolbarButton = (icon: string) => {
  const button = getToolbarButtons().find((node) => iconClassOf(node).includes(`lucide-${icon}`));
  if (!button) throw new Error(`no toolbar button with icon ${icon}`);
  return button;
};

const openMoreMenu = () => {
  fireEvent.click(toolbarButton('ellipsis'));
  return screen.getAllByRole('menuitem');
};

describe('controls', () => {
  it('renders the percentage as an inert readout, not a control', () => {
    mount();

    expect(getPercentage().textContent).toBe('100%');
    expect(getPercentage().getAttribute('role')).toBeNull();
    expect(getPercentage().getAttribute('tabindex')).toBeNull();
    expect(getToolbarButtons().some((node) => (node.textContent ?? '').endsWith('%'))).toBe(false);
  });

  it('renders the toolbarAddon alongside the built-in controls', () => {
    mount({ toolbarAddon: <button data-testid="addon">Addon</button> });

    expect(getToolbar().querySelector('[data-testid="addon"]')).not.toBeNull();
  });

  it('disables the zoom buttons the viewer reports as unavailable', () => {
    const props = mount({ canZoomIn: false, canZoomOut: false });

    expect(toolbarButton('zoom-out').getAttribute('tabindex')).toBe('-1');
    expect(toolbarButton('zoom-in').getAttribute('tabindex')).toBe('-1');
    fireEvent.click(toolbarButton('zoom-in'));
    expect(props.zoomIn).not.toHaveBeenCalled();
  });

  it('forwards zoom button presses', () => {
    const props = mount({ canZoomOut: true });

    fireEvent.click(toolbarButton('zoom-in'));
    fireEvent.click(toolbarButton('zoom-out'));

    expect(props.zoomIn).toHaveBeenCalledTimes(1);
    expect(props.zoomOut).toHaveBeenCalledTimes(1);
  });

  it('reads the percentage against the natural size, not the fitted box', () => {
    const scale = motionValue(1);
    mount({
      fitRect: { height: 488, width: 976, x: 0, y: 0 },
      natural: { height: 2000, width: 4000 },
      scale,
    });

    expect(getPercentage().textContent).toBe(`${Math.round((976 / 4000) * 100)}%`);

    act(() => scale.set(4000 / 976));
    expect(getPercentage().textContent).toBe('100%');
  });

  it('uses the rotated natural width for the percentage of a quarter turn', () => {
    mount({
      fitRect: { height: 585, width: 390, x: 0, y: 0 },
      natural: { height: 800, width: 1200 },
      rotation: 90,
    });

    expect(getPercentage().textContent).toBe(`${Math.round((390 / 800) * 100)}%`);
  });

  it('flips the actual-size toggle to the fit affordance once at 100%', () => {
    const scale = motionValue(1);
    const props = mount({
      fitRect: { height: 488, width: 976, x: 0, y: 0 },
      natural: { height: 2000, width: 4000 },
      scale,
    });

    expect(getActualSizeToggle().getAttribute('data-actual-size')).toBe('actual');
    act(() => scale.set(4000 / 976));
    expect(getActualSizeToggle().getAttribute('data-actual-size')).toBe('fit');

    fireEvent.click(getActualSizeToggle());
    expect(props.toggleActualSize).toHaveBeenCalledTimes(1);
  });

  it('disables the actual-size toggle when the image already fits at 100%', () => {
    mount();

    expect(getActualSizeToggle().getAttribute('tabindex')).toBe('-1');
    expect(getActualSizeToggle().getAttribute('data-actual-size')).toBe('actual');
  });

  it('runs the flip and rotate actions from the more menu', () => {
    const props = mount();

    fireEvent.click(openMoreMenu()[0]);
    fireEvent.click(openMoreMenu()[1]);
    fireEvent.click(openMoreMenu()[2]);
    fireEvent.click(openMoreMenu()[3]);

    expect(props.flipHorizontal).toHaveBeenCalledTimes(1);
    expect(props.flipVertical).toHaveBeenCalledTimes(1);
    expect(props.rotateLeft).toHaveBeenCalledTimes(1);
    expect(props.rotateRight).toHaveBeenCalledTimes(1);
  });
});

describe('copy and download', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();
    vi.stubGlobal('fetch', vi.fn());
    vi.stubGlobal(
      'ClipboardItem',
      vi.fn(function ClipboardItemMock(items: unknown) {
        return items;
      }),
    );
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { write: vi.fn().mockResolvedValue(undefined) },
    });
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.unstubAllGlobals();
  });

  it('copies the displayed source from the more menu and shows a success toast', async () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    vi.mocked(fetch).mockResolvedValue({ blob: () => Promise.resolve(blob) } as Response);
    mount();

    fireEvent.click(openMoreMenu()[4]);

    await waitFor(() =>
      expect(toastMock.success).toHaveBeenCalledWith(imageMessages['image.copySuccess']),
    );
    expect(navigator.clipboard.write).toHaveBeenCalled();
  });

  it('shows an error toast when copy fails', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network error'));
    mount();

    fireEvent.click(openMoreMenu()[4]);

    await waitFor(() =>
      expect(toastMock.error).toHaveBeenCalledWith(imageMessages['image.copyFailed']),
    );
  });

  it('downloads the displayed source and shows a success toast', async () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    vi.mocked(fetch).mockResolvedValue({ blob: () => Promise.resolve(blob) } as Response);
    mount();

    fireEvent.click(toolbarButton('download'));

    await waitFor(() =>
      expect(toastMock.success).toHaveBeenCalledWith(imageMessages['image.downloadSuccess']),
    );
  });

  it('uses a downstream onDownload handler instead of the default', async () => {
    const onDownload = vi.fn().mockResolvedValue(undefined);
    mount({ onDownload });

    fireEvent.click(toolbarButton('download'));

    await waitFor(() => expect(onDownload).toHaveBeenCalledWith('https://example.com/cat.png'));
    expect(fetch).not.toHaveBeenCalled();
  });

  it('copies with a downstream fetchImage instead of the default fetch', async () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    const fetchImage = vi.fn().mockResolvedValue(blob);
    mount({ fetchImage });

    fireEvent.click(openMoreMenu()[4]);

    await waitFor(() =>
      expect(toastMock.success).toHaveBeenCalledWith(imageMessages['image.copySuccess']),
    );
    expect(fetchImage).toHaveBeenCalledWith('https://example.com/cat.png');
    expect(fetch).not.toHaveBeenCalled();
    expect(navigator.clipboard.write).toHaveBeenCalled();
  });

  it('downloads with a downstream fetchImage instead of the default fetch', async () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    const fetchImage = vi.fn().mockResolvedValue(blob);
    mount({ fetchImage });

    fireEvent.click(toolbarButton('download'));

    await waitFor(() =>
      expect(toastMock.success).toHaveBeenCalledWith(imageMessages['image.downloadSuccess']),
    );
    expect(fetchImage).toHaveBeenCalledWith('https://example.com/cat.png');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('keeps onDownload for download when fetchImage is also provided', async () => {
    const fetchImage = vi.fn().mockResolvedValue(new Blob(['x'], { type: 'image/png' }));
    const onDownload = vi.fn().mockResolvedValue(undefined);
    mount({ fetchImage, onDownload });

    fireEvent.click(toolbarButton('download'));

    await waitFor(() => expect(onDownload).toHaveBeenCalledWith('https://example.com/cat.png'));
    expect(fetchImage).not.toHaveBeenCalled();
  });

  it('still copies with fetchImage when onDownload is also provided', async () => {
    const blob = new Blob(['x'], { type: 'image/png' });
    const fetchImage = vi.fn().mockResolvedValue(blob);
    const onDownload = vi.fn().mockResolvedValue(undefined);
    mount({ fetchImage, onDownload });

    fireEvent.click(openMoreMenu()[4]);

    await waitFor(() => expect(fetchImage).toHaveBeenCalledWith('https://example.com/cat.png'));
    expect(onDownload).not.toHaveBeenCalled();
    expect(navigator.clipboard.write).toHaveBeenCalled();
  });

  it('shows an error toast when fetchImage fails during copy', async () => {
    const fetchImage = vi.fn().mockRejectedValue(new Error('cors'));
    mount({ fetchImage });

    fireEvent.click(openMoreMenu()[4]);

    await waitFor(() =>
      expect(toastMock.error).toHaveBeenCalledWith(imageMessages['image.copyFailed']),
    );
    expect(fetchImage).toHaveBeenCalledWith('https://example.com/cat.png');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows an error toast when fetchImage fails during download, without opening a tab', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    const fetchImage = vi.fn().mockRejectedValue(new Error('cors'));
    mount({ fetchImage });

    fireEvent.click(toolbarButton('download'));

    await waitFor(() =>
      expect(toastMock.error).toHaveBeenCalledWith(imageMessages['image.downloadFailed']),
    );
    expect(openSpy).not.toHaveBeenCalled();
    openSpy.mockRestore();
  });

  it('opens the source in a new tab when the blob download is blocked', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    vi.mocked(fetch).mockRejectedValue(new Error('network error'));
    mount();

    fireEvent.click(toolbarButton('download'));

    await waitFor(() =>
      expect(openSpy).toHaveBeenCalledWith(
        'https://example.com/cat.png',
        '_blank',
        'noopener,noreferrer',
      ),
    );
    expect(toastMock.error).not.toHaveBeenCalledWith(imageMessages['image.downloadFailed']);
    openSpy.mockRestore();
  });
});
