import { RadioGroup } from '@base-ui/react/radio-group';
import { Radio } from '@lobehub/ui';

export function Example() {
  return (
    <RadioGroup defaultValue="me" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Radio value="me">Personal workspace</Radio>
      <Radio disabled value="team">
        Team workspace
      </Radio>
    </RadioGroup>
  );
}
