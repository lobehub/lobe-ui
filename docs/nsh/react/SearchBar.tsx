import { Flexbox, SearchBar, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [query, setQuery] = useState('');
  const files = ['App.tsx', 'styles.ts', 'README.md'];
  return (
    <Flexbox gap={12}>
      <SearchBar
        placeholder="Search files"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <Text>
        {files.filter((f) => f.toLowerCase().includes(query.toLowerCase())).join(' · ') ||
          'No matching files'}
      </Text>
    </Flexbox>
  );
}
