import { CodeDiff, Flexbox, Segmented } from 'lobe-ui';
import { signal } from 'nsh';

/** Compare two versions of a file in a unified or split view. */
export function Example() {
  const mode = signal('Unified');
  return (
    <Flexbox gap={12}>
      <Segmented options={['Unified', 'Split']} value={mode()} onChange={mode.set} />
      <CodeDiff
        fileName="theme.ts"
        language="typescript"
        newContent="const size = 16;"
        oldContent="const size = 12;"
        viewMode={mode() === 'Split' ? 'split' : 'unified'}
      />
    </Flexbox>
  );
}
