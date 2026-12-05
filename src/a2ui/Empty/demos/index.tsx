import { Empty } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground EmptyState (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Empty
      action={{ label: 'Create invoice', onClick: () => {} }}
      description="Invoices appear here once your first billing cycle closes."
      title="No invoices yet"
    />
  </A2uiScope>
);
