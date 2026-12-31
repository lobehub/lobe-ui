import { Block, Grid, Text } from '@lobehub/ui';

export function Example() {
  return (
    <Grid gap={10} rows={2}>
      {['Inbox', 'Drafts', 'Sent', 'Archive'].map((name) => (
        <Block key={name} padding={16}>
          <Text strong>{name}</Text>
        </Block>
      ))}
    </Grid>
  );
}
