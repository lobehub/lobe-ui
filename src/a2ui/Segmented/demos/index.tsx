import { Segmented } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `SegmentedControl` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <Segmented defaultValue="Week" label="Range" options={['Day', 'Week', 'Month']} />
  </A2uiScope>
);
