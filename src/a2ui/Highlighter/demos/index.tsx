import { Highlighter } from '@lobehub/ui';
import { A2uiScope } from '@lobehub/ui/a2ui';

// Sample data from the A2UI playground CodeBlock (CopilotKit a2ui-playground, MIT).
const code = `export const playgroundUI = createGenerativeUI({
  id: CATALOG_ID,
  extends: [standardUI],
  components,
});`;

export default () => (
  <A2uiScope>
    <Highlighter fileName="catalog.ts" language="ts">
      {code}
    </Highlighter>
  </A2uiScope>
);
