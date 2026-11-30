import { Button } from '@lobehub/ui';
import { PageHeader } from '@lobehub/ui/dashboard';

export default () => {
  return (
    <PageHeader
      description="A title, a short description, and the page actions. No product name is built in."
      title="Resources"
      action={
        <Button color="primary" variant="solid">
          New resource
        </Button>
      }
    />
  );
};
