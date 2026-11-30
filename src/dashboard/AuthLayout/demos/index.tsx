import { Button, Input } from '@lobehub/ui';
import { AuthLayout } from '@lobehub/ui/dashboard';
import { Box } from 'lucide-react';

export default () => {
  return (
    <AuthLayout
      aside={<div />}
      description="Sign in to the workspace. The mark and the side panel are slots."
      style={{ blockSize: 640, minBlockSize: 0 }}
      title="Welcome back"
      brand={
        <a aria-label="Home" href="#home" style={{ color: 'inherit' }}>
          <Box size={22} />
        </a>
      }
    >
      <Input aria-label="Email" placeholder="Email" />
      <Input aria-label="Password" placeholder="Password" type="password" />
      <Button block color="primary" variant="solid">
        Continue
      </Button>
    </AuthLayout>
  );
};
