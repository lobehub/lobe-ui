import { RadioGroup } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `RadioGroup` (CopilotKit Gen UI 2.0, MIT).
export default () => (
  <A2uiScope>
    <RadioGroup
      defaultValue="team"
      horizontal={false}
      label="Plan"
      options={[
        { label: 'Free', value: 'free' },
        { description: 'Up to 30 seats', label: 'Team', value: 'team' },
        { label: 'Enterprise', value: 'enterprise' },
      ]}
    />
  </A2uiScope>
);
