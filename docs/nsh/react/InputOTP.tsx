import { Flexbox, InputOTP, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [code, setCode] = useState('420');
  return (
    <Flexbox align="center" gap={12}>
      <InputOTP aria-label="Verification code" defaultValue="420" length={6} onChange={setCode} />
      <Text type="secondary">{code.length === 6 ? 'Code entered' : 'Enter all six digits'}</Text>
    </Flexbox>
  );
}
