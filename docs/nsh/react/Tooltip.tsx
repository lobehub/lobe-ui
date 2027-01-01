import { Tag, Tooltip } from '@lobehub/ui';

export function Example() {
  return (
    <Tooltip title="Visible only to you">
      <Tag color="info">Private project</Tag>
    </Tooltip>
  );
}
