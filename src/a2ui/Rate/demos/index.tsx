import { Rate } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground Rating (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <Rate label="Customer rating" reviewCount={1284} value={4.6} />
  </A2uiScope>
);
