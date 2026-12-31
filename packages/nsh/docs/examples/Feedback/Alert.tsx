import { Alert, Flexbox } from 'lobe-ui';

/** Communicate a status with a title and supporting detail. */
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
