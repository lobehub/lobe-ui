import { Button, type ButtonVariant, Flexbox } from '@lobehub/ui';

const variants: ButtonVariant[] = [
  'primary',
  'secondary',
  'outline',
  'dashed',
  'ghost',
  'text',
  'link',
  'destructive',
];

export default () => (
  <Flexbox gap={16} padding={16}>
    <Flexbox horizontal align={'center'} gap={12} style={{ flexWrap: 'wrap' }}>
      {variants.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </Flexbox>
    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>danger</span>
      <Flexbox horizontal align={'center'} gap={12} style={{ flexWrap: 'wrap' }}>
        {variants
          .filter((variant) => variant !== 'destructive' && variant !== 'primary')
          .map((variant) => (
            <Button danger key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
      </Flexbox>
    </Flexbox>
    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>disabled</span>
      <Flexbox horizontal align={'center'} gap={12} style={{ flexWrap: 'wrap' }}>
        {variants.map((variant) => (
          <Button disabled key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </Flexbox>
    </Flexbox>
  </Flexbox>
);
