import { resolveButtonAppearance, withDefaultVariant } from '../appearance';

const resolveWithDefault = (props: Parameters<typeof resolveButtonAppearance>[0]) =>
  resolveButtonAppearance({ ...props, ...withDefaultVariant(props, 'primary') });

describe('withDefaultVariant', () => {
  test('applies the default when the caller picks no variant', () => {
    expect(resolveWithDefault({}).variant).toBe('primary');
    expect(resolveWithDefault({ ghost: false }).variant).toBe('primary');
  });

  test('yields to the caller variant', () => {
    expect(resolveWithDefault({ variant: 'outline' }).variant).toBe('outline');
    expect(resolveWithDefault({ variant: 'destructive' })).toMatchObject({
      danger: true,
      variant: 'destructive',
    });
  });

  // A modal's okButtonProps={{ danger: true }} used to turn type="primary" red.
  test('keeps danger and the deprecated props working as they did over type="primary"', () => {
    expect(resolveWithDefault({ danger: true })).toMatchObject({
      danger: true,
      variant: 'primary',
    });
    expect(resolveWithDefault({ type: 'text' }).variant).toBe('ghost');
    expect(resolveWithDefault({ ghost: true }).variant).toBe('ghost');
  });
});
