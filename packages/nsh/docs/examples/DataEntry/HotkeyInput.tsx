import { Flexbox, HotkeyInput, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Record a key combination and flag shortcuts already in use. */
export function Example() {
  const notice = signal('Focus the field and press a shortcut.');
  const value = signal('');
  return (
    <Flexbox gap={10}>
      <HotkeyInput
        allowClear
        hotkeyConflicts={['ctrl+s']}
        value={value()}
        onConflict={() => notice.set('Already assigned')}
        onChange={(key) => {
          value.set(key);
          notice.set(key || 'Cleared');
        }}
      />
      <Text type="secondary">{notice()}</Text>
    </Flexbox>
  );
}
