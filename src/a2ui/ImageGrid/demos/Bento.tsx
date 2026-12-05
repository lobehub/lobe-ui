import { ImageGrid } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { images } from './data';

export default () => (
  <A2uiScope>
    <ImageGrid
      images={images.slice(0, 5).map(({ caption: _, ...image }) => image)}
      layout="bento"
      style={{ maxWidth: 560 }}
    />
  </A2uiScope>
);
