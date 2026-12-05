import { Flexbox, Tag, Tooltip } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI standard `Tooltip` (CopilotKit Gen UI, MIT).
export default () => (
  <A2uiScope>
    <Flexbox horizontal align="center" gap={8}>
      <span>Audit log</span>
      <Tooltip title="Available to every workspace in December.">
        <Tag color="info" shape="round" size="small" tabIndex={0}>
          Beta
        </Tag>
      </Tooltip>
    </Flexbox>
  </A2uiScope>
);
