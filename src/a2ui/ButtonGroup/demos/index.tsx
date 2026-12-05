import { ButtonGroup } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `ButtonGroup` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <ButtonGroup
      defaultValue="yearly"
      label="Billing period"
      options={[
        { label: 'Monthly', value: 'monthly' },
        { label: 'Quarterly', value: 'quarterly' },
        { label: 'Yearly', value: 'yearly' },
      ]}
    />
  </A2uiScope>
);
