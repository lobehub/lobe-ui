import { A2uiScope } from '@lobehub/ui/a2ui';
import { Surface } from '@lobehub/ui/dashboard';

export default () => (
  <A2uiScope>
    <Surface title="This week">
      <span style={{ fontSize: 13 }}>
        The A2UI playground card: surface, 1px hairline, 14px radius and a soft shadow, with a top
        sheen and inner highlight in dark mode.
      </span>
    </Surface>
  </A2uiScope>
);
