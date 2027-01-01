import { Tag, Tooltip } from 'lobe-ui';

/** Hover over a label to reveal a short explanation. */
export function Example() {
  return (
    <Tooltip title="Visible only to you">
      <Tag color="info">Private project</Tag>
    </Tooltip>
  );
}
