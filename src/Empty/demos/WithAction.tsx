import { Button, Empty } from '@lobehub/ui';

export default () => (
  <Empty
    description="Create your first item to get started"
    title="No Items"
    action={
      <Button color="primary" variant="solid">
        Create Item
      </Button>
    }
  />
);
