import { resolveButtonAppearance, withDefaultAppearance } from '../appearance';

const solidPrimary = { color: 'primary', variant: 'solid' } as const;

const resolveWithDefaults = (props: Parameters<typeof withDefaultAppearance>[0]) =>
  resolveButtonAppearance({ ...props, ...withDefaultAppearance(props, solidPrimary) });

describe('withDefaultAppearance', () => {
  test('applies the defaults when the caller picks nothing', () => {
    expect(resolveWithDefaults(undefined)).toEqual(solidPrimary);
    expect(resolveWithDefaults({ danger: false, ghost: false })).toEqual(solidPrimary);
  });

  test('lets the caller override either half with the new props', () => {
    expect(resolveWithDefaults({ color: 'danger' })).toEqual({ color: 'danger', variant: 'solid' });
    expect(resolveWithDefaults({ variant: 'outlined' })).toEqual({
      color: 'primary',
      variant: 'outlined',
    });
  });

  // A modal's okButtonProps={{ danger: true }} used to turn type="primary" red.
  test('keeps the deprecated props winning as they did over type="primary"', () => {
    expect(resolveWithDefaults({ danger: true })).toEqual({ color: 'danger', variant: 'solid' });
    expect(resolveWithDefaults({ type: 'text' })).toEqual({
      color: 'default',
      variant: 'borderless',
    });
    expect(resolveWithDefaults({ ghost: true })).toEqual({
      color: 'primary',
      variant: 'borderless',
    });
  });
});
