import { CheckboxGroup, Flexbox, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Collect multiple choices as an array of selected values. */
export function Example() {
  const values = signal(['Design', 'Docs']);
  return (
    <Flexbox gap={16}>
      <CheckboxGroup options={['Design', 'Code', 'Docs']} value={values()} onChange={values.set} />
      <Text type="secondary">{values().join(' · ') || 'Nothing selected'}</Text>
    </Flexbox>
  );
}
