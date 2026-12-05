import { Popover } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `Popover` (CopilotKit Gen UI, MIT).
export default () => (
  <A2uiScope>
    <Popover content="Anyone who signed in during the billing month.">
      <span style={{ cursor: 'pointer' }}>What counts as an active seat?</span>
    </Popover>
  </A2uiScope>
);
