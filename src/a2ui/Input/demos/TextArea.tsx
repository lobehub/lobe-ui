import { TextArea } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `TextArea` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <TextArea label="What could be better?" placeholder="Tell us in a sentence or two" rows={3} />
  </A2uiScope>
);
