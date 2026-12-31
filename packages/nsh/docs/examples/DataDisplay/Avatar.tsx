import { Avatar, Flexbox, getToken } from 'lobe-ui';

/** Show deterministic avatar artwork at different sizes. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={16}>
      <Avatar size={32} title="Alex" />
      <Avatar background={getToken().info.bg} size={44} title="Riley" />
      <Avatar background={getToken().success.bg} shape="square" size={56} title="Lobe" />
    </Flexbox>
  );
}
