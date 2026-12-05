import { Select } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `Select` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <Select
      defaultValue="eu"
      label="Region"
      options={[
        { label: 'United States', value: 'us' },
        { label: 'Europe', value: 'eu' },
        { label: 'Asia Pacific', value: 'apac' },
      ]}
    />
  </A2uiScope>
);
