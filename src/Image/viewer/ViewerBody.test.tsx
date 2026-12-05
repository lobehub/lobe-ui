import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';

import Image from '../Image';
import { renderWithMotion } from './testUtils';

const openViewer = async () => {
  const onOpenChange = vi.fn();
  renderWithMotion(
    <Image alt="cat" preview={{ onOpenChange }} src="https://example.com/cat.png" />,
  );
  fireEvent.click(screen.getByAltText('cat'));
  const dialog = await screen.findByRole('dialog');
  onOpenChange.mockClear();
  return { image: within(dialog).getByAltText('cat'), onOpenChange };
};

const clickImage = (image: HTMLElement, detail = 1) => {
  fireEvent.pointerDown(image, { button: 0 });
  fireEvent.click(image, { detail });
};

const wait = (ms: number) => act(() => new Promise((resolve) => setTimeout(resolve, ms)));

describe('viewer image click', () => {
  it('closes on a single click once the double-click window passes', async () => {
    const { image, onOpenChange } = await openViewer();

    clickImage(image);
    expect(onOpenChange).not.toHaveBeenCalled();

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('stays open when a second click turns it into a double click', async () => {
    const { image, onOpenChange } = await openViewer();

    clickImage(image);
    await wait(100);
    clickImage(image, 2);
    await wait(400);

    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe('viewer wheel dismiss', () => {
  it('closes once scrolling down at the fitted size passes the threshold', async () => {
    const { image, onOpenChange } = await openViewer();

    fireEvent.wheel(image, { deltaY: 60 });
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.wheel(image, { deltaY: 60 });

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it('never closes on a ctrl+wheel pinch', async () => {
    const { image, onOpenChange } = await openViewer();

    fireEvent.wheel(image, { ctrlKey: true, deltaY: 300 });
    await wait(50);

    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('stays disarmed after a zoom until the wheel goes idle', async () => {
    const { image, onOpenChange } = await openViewer();

    fireEvent.wheel(image, { deltaY: -40 });
    fireEvent.wheel(image, { deltaY: 300 });
    await wait(50);
    expect(onOpenChange).not.toHaveBeenCalled();

    await wait(350);
    fireEvent.wheel(image, { deltaY: 120 });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });
});
