import { CheckboxGroup, Flexbox, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [values, setValues] = useState(['Design', 'Docs']);
  return (
    <Flexbox gap={16}>
      <CheckboxGroup options={['Design', 'Code', 'Docs']} value={values} onChange={setValues} />
      <Text type="secondary">{values.join(' · ') || 'Nothing selected'}</Text>
    </Flexbox>
  );
}
