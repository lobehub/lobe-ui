import { Flexbox, Markdown, Skeleton, Switch } from 'lobe-ui';
import { signal } from 'nsh';

/** Reserve space for content while it loads. */
export function Example() {
  const loading = signal(true);
  return (
    <Flexbox gap={16}>
      <Switch checked={loading()} label="Loading" onChange={loading.set} />
      {loading() ? (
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
