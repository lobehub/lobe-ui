import { Checkbox, Flexbox } from 'lobe-ui';

/** Toggle a single preference or show a mixed selection. */
export function Example() {
  return (
    <Flexbox gap={14}>
      <Checkbox defaultChecked>Desktop notifications</Checkbox>
      <Checkbox>Email summary</Checkbox>
      <Checkbox disabled>Managed by admin</Checkbox>
    </Flexbox>
  );
}
