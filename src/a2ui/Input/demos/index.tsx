import { Input } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `TextField` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <Input label="Work email" placeholder="name@company.com" type="email" />
  </A2uiScope>
);
