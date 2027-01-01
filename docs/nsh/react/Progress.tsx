import { Center, Flexbox, Progress, Slider } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [value, setValue] = useState(68);
  return (
    <Flexbox gap={18}>
      <Center>
        <Progress percent={value} size={72} type="circle" />
      </Center>
      <Progress label="Uploading" percent={value} />
      <Slider value={value} onChange={setValue} />
    </Flexbox>
  );
}
