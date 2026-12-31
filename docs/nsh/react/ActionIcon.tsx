import { ActionIcon, Flexbox, Segmented, Text } from '@lobehub/ui';
import { Bookmark, BookmarkCheck, Copy, Pencil, Trash } from 'lucide-react';
import { useState } from 'react';

export function Example() {
  const [saved, setSaved] = useState(false);
  const [size, setSize] = useState('Middle');
  const scale = () => (size === 'Small' ? 'small' : size === 'Large' ? 'large' : 'middle');
  const [action, setAction] = useState('Save for later');
  return (
    <Flexbox align="center" gap={16}>
      <Flexbox align="center">
        <Segmented options={['Small', 'Middle', 'Large']} value={size} onChange={setSize} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={10}>
        <ActionIcon
          active={saved}
          aria-label={saved ? 'Remove bookmark' : 'Bookmark'}
          icon={saved ? BookmarkCheck : Bookmark}
          size={scale()}
          title={saved ? 'Remove bookmark' : 'Bookmark'}
          onClick={() => {
            setSaved(!saved);
            setAction(!saved ? 'Bookmarked' : 'Save for later');
          }}
        />
        <ActionIcon
          aria-label="Edit"
          icon={Pencil}
          size={scale()}
          title="Edit"
          variant="filled"
          onClick={() => setAction('Edit selected')}
        />
        <ActionIcon
          aria-label="Copy"
          icon={Copy}
          size={scale()}
          title="Copy"
          variant="outlined"
          onClick={() => setAction('Copy selected')}
        />
        <ActionIcon
          danger
          disabled
          aria-label="Delete"
          icon={Trash}
          size={scale()}
          title="Delete"
        />
      </Flexbox>
      <Text type="secondary">{action}</Text>
    </Flexbox>
  );
}
