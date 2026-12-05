import { Switch } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `Switch` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Switch
      description="Refunds under $50 skip the review queue."
      label="Auto-approve small refunds"
    />
  </A2uiScope>
);
