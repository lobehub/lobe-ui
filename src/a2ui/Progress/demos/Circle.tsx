import { Progress } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground RadialProgress (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Progress label="Sprint 42 completion" percent={68} status="success" type="circle" />
  </A2uiScope>
);
