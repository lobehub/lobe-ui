import { ProfileCard } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { profile } from './data';

export default () => (
  <A2uiScope>
    <ProfileCard {...profile} style={{ maxWidth: 560 }} />
  </A2uiScope>
);
