import { ReceiptCard } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { receipt } from './data';

export default () => (
  <A2uiScope>
    <ReceiptCard {...receipt} style={{ maxWidth: 560 }} />
  </A2uiScope>
);
