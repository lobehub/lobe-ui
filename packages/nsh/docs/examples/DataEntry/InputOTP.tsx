import { Flexbox, InputOTP, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Enter a one-time code in separate digit cells. */
export function Example() {
  const code = signal('420');
  return (
    <Flexbox align="center" gap={12}>
      <InputOTP
        accessibilityLabel="Verification code"
        defaultValue="420"
        length={6}
        onChange={code.set}
      />
      <Text type="secondary">{code().length === 6 ? 'Code entered' : 'Enter all six digits'}</Text>
    </Flexbox>
  );
}
