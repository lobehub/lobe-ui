import { ComparisonTable } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground ComparisonTable (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <ComparisonTable
      highlight={1}
      options={['Starter', 'Pro', 'Enterprise']}
      title="Pick a plan"
      rows={[
        { feature: 'Price per seat', values: ['$0', '$24/mo', 'Custom'] },
        { feature: 'Projects', values: [3, 'Unlimited', 'Unlimited'] },
        { feature: 'SSO and SAML', values: [false, true, true] },
        { feature: 'Audit log', values: [false, true, true] },
        { feature: 'Dedicated support', values: [false, false, true] },
        { feature: 'Uptime SLA', values: ['', '99.9%', '99.99%'] },
      ]}
    />
  </A2uiScope>
);
