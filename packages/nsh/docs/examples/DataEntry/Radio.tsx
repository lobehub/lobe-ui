import { Flexbox, Radio } from 'lobe-ui';

/** Show an individual radio option in its selected or disabled state. */
export function Example() {
  return (
    <Flexbox gap={14}>
      <Radio defaultChecked>Personal workspace</Radio>
      <Radio disabled>Team workspace</Radio>
    </Flexbox>
  );
}
