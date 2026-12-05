import { VideoEmbed } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

export default () => (
  <A2uiScope>
    <VideoEmbed
      style={{ maxWidth: 560 }}
      title="Flower (MDN, CC0)"
      url="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    />
  </A2uiScope>
);
