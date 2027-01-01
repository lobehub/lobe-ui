import { Checkbox, Flexbox } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox gap={14}>
      <Checkbox defaultChecked>Desktop notifications</Checkbox>
      <Checkbox>Email summary</Checkbox>
      <Checkbox disabled>Managed by admin</Checkbox>
    </Flexbox>
  );
}
