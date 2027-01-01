import { InputPassword } from 'lobe-ui';

/** Mask sensitive input and let the user reveal it with the eye button. */
export function Example() {
  return <InputPassword defaultValue="sample-only" label="Password" />;
}
