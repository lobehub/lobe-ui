import { Empty } from 'lobe-ui';

/** Explain why a collection is empty and provide a next action. */
export function Example() {
  return (
    <Empty
      description="Try another folder or a shorter search term."
      title="No matching files"
      variant="dashed"
    />
  );
}
