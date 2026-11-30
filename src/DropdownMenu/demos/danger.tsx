import { Button, DropdownMenu } from '@lobehub/ui';

import { dangerItems } from './data';

export default () => {
  return (
    <DropdownMenu nativeButton items={dangerItems}>
      <Button color={'danger'}>Danger Items</Button>
    </DropdownMenu>
  );
};
