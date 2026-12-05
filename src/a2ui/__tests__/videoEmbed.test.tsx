import { cleanup, render } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import VideoEmbed from '@/VideoEmbed';

afterEach(cleanup);

const url = 'https://youtu.be/aircAruvnKk';

describe('VideoEmbed in A2uiScope', () => {
  test('restyles the frame and the caption', () => {
    const { container: plain } = render(<VideoEmbed title="A" url={url} />);
    const frame = plain.querySelector('.lobe-video-embed__frame')!.className;
    const caption = plain.querySelector('.lobe-video-embed__caption')!.className;
    cleanup();
    const { container } = render(
      <A2uiScope>
        <VideoEmbed title="A" url={url} />
      </A2uiScope>,
    );
    expect(container.querySelector('.lobe-video-embed__frame')!.className).not.toBe(frame);
    expect(container.querySelector('.lobe-video-embed__caption')!.className).not.toBe(caption);
  });
});
