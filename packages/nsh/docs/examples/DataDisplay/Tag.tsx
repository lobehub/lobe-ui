import { Flexbox, Tag } from 'lobe-ui';
import { CircleCheck, Pencil } from 'lobe-ui/lucide';

/** Label items with status colors and allow individual tags to be removed. */
export function Example() {
  return (
    <Flexbox horizontal gap={10} wrap="wrap">
      <Tag color="success" icon={CircleCheck} shape="round">
        Published
      </Tag>
      <Tag color="warning" icon={Pencil}>
        Draft
      </Tag>
      <Tag closable color="info">
        Design
      </Tag>
    </Flexbox>
  );
}
