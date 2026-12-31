import { Flexbox, Text, Tree } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [file, setFile] = useState('Choose a file');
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
        onSelect={(_, info) => setFile(String(info.node.title))}
      />
      <Text type="secondary">{file}</Text>
    </Flexbox>
  );
}
