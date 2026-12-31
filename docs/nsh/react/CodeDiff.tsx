import { CodeDiff, Flexbox, Segmented } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [mode, setMode] = useState('Unified');
  return (
    <Flexbox gap={12}>
      <Segmented options={['Unified', 'Split']} value={mode} onChange={setMode} />
      <CodeDiff
        fileName="theme.ts"
        language="typescript"
        newContent="const size = 16;"
        oldContent="const size = 12;"
        viewMode={mode === 'Split' ? 'split' : 'unified'}
      />
    </Flexbox>
  );
}
