import { A2uiScope } from '@lobehub/ui/a2ui';
import { Section, StatCard } from '@lobehub/ui/dashboard';

// Sample data from the A2UI playground `Section` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Section desc="Activity across your workspace." eyebrow="Overview" title="This week">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <StatCard label="Commits" value="342" />
        <StatCard label="PRs merged" value="57" />
      </div>
    </Section>
  </A2uiScope>
);
