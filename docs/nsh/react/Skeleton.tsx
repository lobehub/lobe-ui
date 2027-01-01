import { Flexbox, Markdown, Skeleton, Switch } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [loading, setLoading] = useState(true);
  return (
    <Flexbox gap={16}>
      <Switch checked={loading} label="Loading" onChange={setLoading} />
      {loading ? (
        <Flexbox gap={10}>
          <Skeleton height={20} width="42%" />
          <Skeleton width="100%" />
          <Skeleton width="74%" />
        </Flexbox>
      ) : (
        <Markdown>
          {'**Getting started**\n\nInstall the module and run your first native app.'}
        </Markdown>
      )}
    </Flexbox>
  );
}
