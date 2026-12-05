import { Alert, Flexbox } from '@lobehub/ui';

export default () => (
  <Flexbox gap={8} padding={16}>
    <Alert
      action={{ label: 'Learn more', onClick: () => {} }}
      description="Fixed-schema surfaces paint as soon as the data lands. Use them for the requests you see every day."
      title="Tip"
      variant="callout"
    />
    <Alert title="Pin a chat to keep it at the top of the list." variant="callout" />
  </Flexbox>
);
