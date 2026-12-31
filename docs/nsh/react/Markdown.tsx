import { Markdown } from '@lobehub/ui';

export function Example() {
  const content =
    '## Quick start\n\nRun `nsh check` before building.\n\n- Open the **docs** app\n- Select a component\n- Copy the example';
  return <Markdown>{content}</Markdown>;
}
