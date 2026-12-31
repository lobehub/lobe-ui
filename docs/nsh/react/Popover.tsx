import { Button, Flexbox, Popover, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Popover
      content={
        <Flexbox gap={6}>
          <Text strong>Personal workspace</Text>
          <Text type="secondary">Only you can access this project.</Text>
        </Flexbox>
      }
    >
      <Button>Workspace details</Button>
    </Popover>
  );
}
