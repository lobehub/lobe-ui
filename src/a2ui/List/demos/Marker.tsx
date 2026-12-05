import { List, Tag } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

export default () => (
  <A2uiScope>
    <List
      marker="none"
      items={[
        {
          description: 'GitHub, GitLab or Bitbucket',
          key: 'connect',
          label: 'Connect your repository',
          marker: '1',
          value: 'Done',
        },
        {
          children: (
            <Tag color="info" size="small">
              Recommended
            </Tag>
          ),
          description: 'We detected Next.js',
          key: 'preset',
          label: 'Pick a framework preset',
          marker: '2',
        },
        {
          description: 'Available after step 2',
          disabled: true,
          key: 'deploy',
          label: 'Deploy the main branch',
          marker: '3',
        },
      ]}
    />
  </A2uiScope>
);
