import { Button, Divider, Flexbox } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox gap={14}>
      <Button block variant="primary">
        Continue with email
      </Button>
      <Divider>or</Divider>
      <Button block>Use a passkey</Button>
      <Divider dashed />
    </Flexbox>
  );
}
