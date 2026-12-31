import { Flexbox, HotkeyInput, Text } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [notice, setNotice] = useState('Focus the field and press a shortcut.');
  const [value, setValue] = useState('');
  return (
    <Flexbox gap={10}>
      <HotkeyInput
        allowClear
        hotkeyConflicts={['ctrl+s']}
        value={value}
        onConflict={() => setNotice('Already assigned')}
        onChange={(key) => {
          setValue(key);
          setNotice(key || 'Cleared');
        }}
      />
      <Text type="secondary">{notice}</Text>
    </Flexbox>
  );
}
