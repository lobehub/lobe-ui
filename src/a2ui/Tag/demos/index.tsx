import { Flexbox, Tag } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground TagList (CopilotKit a2ui-playground, MIT).
const tags = [
  'TypeScript',
  'React 19',
  'Edge runtime',
  'Postgres',
  'OpenTelemetry',
  'Tailwind',
  'pnpm',
];

export default () => {
  return (
    <A2uiScope>
      <Flexbox horizontal gap={6} wrap="wrap">
        {tags.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Flexbox>
    </A2uiScope>
  );
};
