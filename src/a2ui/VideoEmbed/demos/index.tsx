import { VideoEmbed } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground `VideoEmbed` (CopilotKit a2ui-playground, MIT).
export default () => (
  <A2uiScope>
    <VideoEmbed
      style={{ maxWidth: 560 }}
      title="But what is a neural network? 3Blue1Brown"
      url="https://www.youtube.com/watch?v=aircAruvnKk"
    />
  </A2uiScope>
);
