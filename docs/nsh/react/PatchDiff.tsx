import { PatchDiff } from '@lobehub/ui';

export function Example() {
  const patch = [
    '--- a/settings.ts',
    '+++ b/settings.ts',
    '@@ -1 +1 @@',
    '-const debug = true;',
    '+const debug = false;',
    '',
  ].join('\n');
  return (
    <PatchDiff fileName="settings.ts" language="typescript" patch={patch} viewMode="unified" />
  );
}
