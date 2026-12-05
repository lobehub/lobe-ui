import { ChipSelect } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `ChipSelect` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <ChipSelect
      defaultValue={['deploys', 'incidents']}
      label="Notify me about"
      options={[
        { label: 'Deploys', value: 'deploys' },
        { label: 'Incidents', value: 'incidents' },
        { label: 'Billing', value: 'billing' },
        { label: 'Security', value: 'security' },
        { label: 'Usage spikes', value: 'usage' },
      ]}
    />
  </A2uiScope>
);
