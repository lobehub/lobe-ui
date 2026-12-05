import { FollowUp } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `FollowUp` (CopilotKit standard catalog, MIT).
export default () => (
  <A2uiScope>
    <FollowUp
      items={['Compare with last quarter', 'Break down by region', 'Export as CSV']}
      title="Try next"
    />
  </A2uiScope>
);
