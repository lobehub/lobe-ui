import { Accordion, Text } from 'lobe-ui';

/** Reveal related answers independently or keep only one open. */
export function Example() {
  return (
    <Accordion
      multiple
      defaultValue={['render']}
      items={[
        {
          key: 'render',
          title: 'How is this rendered?',
          children: <Text>GPUI renders the native window.</Text>,
        },
        {
          key: 'theme',
          title: 'Where do colors come from?',
          children: <Text>The light and dark palettes come from Lobe UI.</Text>,
        },
      ]}
    />
  );
}
