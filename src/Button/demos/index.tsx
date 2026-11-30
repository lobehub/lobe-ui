import { Button, type ButtonColor, type ButtonVariant, Flexbox } from '@lobehub/ui';

const variants: ButtonVariant[] = [
  'solid',
  'filled',
  'outlined',
  'dashed',
  'borderless',
  'text',
  'link',
];
const colors: ButtonColor[] = ['default', 'primary', 'danger'];

export default () => (
  <Flexbox gap={16} padding={16}>
    {colors.map((color) => (
      <Flexbox gap={8} key={color}>
        <span style={{ fontSize: 12, opacity: 0.6 }}>color=&quot;{color}&quot;</span>
        <Flexbox horizontal align={'center'} gap={12} style={{ flexWrap: 'wrap' }}>
          {variants.map((variant) => (
            <Button color={color} key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </Flexbox>
      </Flexbox>
    ))}
    <Flexbox gap={8}>
      <span style={{ fontSize: 12, opacity: 0.6 }}>disabled</span>
      <Flexbox horizontal align={'center'} gap={12} style={{ flexWrap: 'wrap' }}>
        {variants.map((variant) => (
          <Button disabled color={'primary'} key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </Flexbox>
    </Flexbox>
  </Flexbox>
);
