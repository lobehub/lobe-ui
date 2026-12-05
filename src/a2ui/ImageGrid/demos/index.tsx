import { ImageGrid } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { images } from './data';

export default () => (
  <A2uiScope>
    <ImageGrid images={images} style={{ maxWidth: 560 }} />
  </A2uiScope>
);
