import { RadioGroup } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

export default () => (
  <A2uiScope>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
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
      <RadioGroup
        defaultValue="team"
        label="Plan"
        optionVariant="pills"
        options={[
          { label: 'Free', value: 'free' },
          { label: 'Team', value: 'team' },
          { label: 'Enterprise', value: 'enterprise' },
        ]}
      />
      <RadioGroup
        defaultValue="team"
        label="Plan"
        optionVariant="cards"
        options={[
          { description: 'For side projects', label: 'Free', value: 'free' },
          { description: 'Up to 30 seats', label: 'Team', value: 'team' },
          { description: 'SSO and SLA', label: 'Enterprise', value: 'enterprise' },
        ]}
      />
    </div>
  </A2uiScope>
);
