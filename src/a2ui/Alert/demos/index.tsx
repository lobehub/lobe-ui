import { Alert } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground Alert (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Alert
      description="You will hit the request limit in about 3 days at the current rate."
      title="Usage at 92% of plan"
      type="warning"
    />
  </A2uiScope>
);
