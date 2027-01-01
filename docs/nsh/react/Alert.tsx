import { Alert, Flexbox } from '@lobehub/ui';

export function Example() {
  return (
    <Flexbox gap={12}>
      <Alert description="Your team can now see the update." title="Changes saved" type="success" />
      <Alert
        closable
        description="You have 250 MB remaining."
        title="Storage is almost full"
        type="warning"
      />
    </Flexbox>
  );
}
