import { Block, Grid, Text } from 'lobe-ui';

/** Place equal-width cells in a grid. The rows prop sets the column count. */
export function Example() {
  return (
    <Grid gap={10} rows={2}>
      <Each key={(name) => name} of={['Inbox', 'Drafts', 'Sent', 'Archive']}>
        {(name) => (
          <Block padding={16}>
            <Text strong>{name()}</Text>
          </Block>
        )}
      </Each>
    </Grid>
  );
}
