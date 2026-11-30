import { Button, Empty } from '@lobehub/ui';

export default () => (
  <Empty
    action={<Button variant="primary">Create Item</Button>}
    description="Create your first item to get started"
    title="No Items"
  />
);
