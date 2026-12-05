import { DatePicker } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `DatePicker` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <DatePicker
      defaultValue={new Date(2026, 10, 12)}
      label="Launch date"
      placeholder="Pick a date"
    />
  </A2uiScope>
);
