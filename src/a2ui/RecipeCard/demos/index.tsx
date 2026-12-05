import { RecipeCard } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { recipe } from './data';

export default () => (
  <A2uiScope>
    <RecipeCard {...recipe} style={{ maxWidth: 780 }} />
  </A2uiScope>
);
