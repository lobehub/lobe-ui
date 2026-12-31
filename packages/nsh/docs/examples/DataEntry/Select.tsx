import { Flexbox, Select, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Choose a single option from a native popup menu. */
export function Example() {
  const model = signal('Balanced');
  return (
    <Flexbox gap={10}>
      <Text strong>Default model</Text>
      <Select
        options={['Swift', 'Balanced', 'Reasoning']}
        value={model()}
        onChange={(v) => model.set(v ?? 'Balanced')}
      />
      <Text type="secondary">Selected · {model()}</Text>
    </Flexbox>
  );
}
