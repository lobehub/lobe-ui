import { Flexbox, Text, Tree } from 'lobe-ui';
import { signal } from 'nsh';

/** Browse a nested file structure with expandable folders and single selection. */
export function Example() {
  const file = signal('Choose a file');
  return (
    <Flexbox gap={12}>
      <Tree
        defaultExpandedKeys={['src']}
        treeData={[
          {
            key: 'src',
            title: 'src',
            children: [
              { key: 'app', title: 'App.tsx' },
              { key: 'theme', title: 'theme.ts' },
            ],
          },
          { key: 'docs', title: 'README.md' },
        ]}
        onSelect={(_, info) => file.set(info.node.title)}
      />
      <Text type="secondary">{file()}</Text>
    </Flexbox>
  );
}
