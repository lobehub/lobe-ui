import { Checkbox } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `CheckBox` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Checkbox defaultChecked>Email me a weekly summary</Checkbox>
      <Checkbox>Include archived projects</Checkbox>
      <Checkbox defaultChecked shape="square">
        Square box
      </Checkbox>
    </div>
  </A2uiScope>
);
