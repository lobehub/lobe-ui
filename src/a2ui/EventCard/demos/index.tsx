import { EventCard, toast } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

import { event } from './data';

export default () => (
  <A2uiScope>
    <EventCard {...event} style={{ maxWidth: 560 }} onAction={() => toast.success('RSVP sent')} />
  </A2uiScope>
);
