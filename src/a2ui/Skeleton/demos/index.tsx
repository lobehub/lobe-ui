import { Flexbox, Skeleton } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// The three placeholders of the A2UI playground `Skeleton` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Flexbox gap={16} style={{ width: '100%' }}>
      <Skeleton lines={3} type="text" />
      <Skeleton type="card" />
      <Skeleton type="chart" />
    </Flexbox>
  </A2uiScope>
);
