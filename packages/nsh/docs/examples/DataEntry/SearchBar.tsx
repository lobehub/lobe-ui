import { Flexbox, SearchBar, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Filter a list as you type and clear the query to restore all results. */
export function Example() {
  const query = signal('');
  const files = ['App.tsx', 'styles.ts', 'README.md'];
  return (
    <Flexbox gap={12}>
      <SearchBar placeholder="Search files" value={query()} onChange={query.set} />
      <Text>
        {files.filter((f) => f.toLowerCase().includes(query().toLowerCase())).join(' · ') ||
          'No matching files'}
      </Text>
    </Flexbox>
  );
}
