import { Avatar, Flexbox, useTheme } from '@lobehub/ui';

export function Example() {
  const theme = useTheme();
  return (
    <Flexbox horizontal align="center" gap={16}>
      <Avatar size={32} title="Alex" />
      <Avatar background={theme.colorInfoBg} size={44} title="Riley" />
      <Avatar background={theme.colorSuccessBg} shape="square" size={56} title="Lobe" />
    </Flexbox>
  );
}
