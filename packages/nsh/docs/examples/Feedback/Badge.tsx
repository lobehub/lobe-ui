import { Avatar, Badge, Flexbox } from 'lobe-ui';

/** Show notification counts, overflow and presence indicators. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={26}>
      <Badge count={120}>
        <Avatar size={42} title="Alex" />
      </Badge>
      <Badge dot>
        <Avatar size={42} title="Kai" />
      </Badge>
      <Badge status="success" text="Online" />
    </Flexbox>
  );
}
