import { Flexbox, Tag } from '@lobehub/ui';
import { CircleCheck, Pencil } from 'lucide-react';

export function Example() {
  return (
    <Flexbox horizontal gap={10} wrap="wrap">
      <Tag color="success" icon={<CircleCheck size={12} />} shape="round">
        Published
      </Tag>
      <Tag color="warning" icon={<Pencil size={12} />}>
        Draft
      </Tag>
      <Tag closable color="info">
        Design
      </Tag>
    </Flexbox>
  );
}
