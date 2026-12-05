import { WeatherCard } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { weather } from './data';

export default () => (
  <A2uiScope>
    <WeatherCard {...weather} style={{ maxWidth: 560 }} />
  </A2uiScope>
);
