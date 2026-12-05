import { Progress } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground Progress (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Progress caption="72 GB of 100 GB, resets Nov 1" label="Storage used" percent={72} />
  </A2uiScope>
);
