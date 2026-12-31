import { ActionIcon, Flexbox, Segmented, Text } from 'lobe-ui';
import { Bookmark, BookmarkCheck, Copy, Pencil, Trash } from 'lobe-ui/lucide';
import { signal } from 'nsh';

/** Choose a hit area and compare borderless, filled and outlined actions. Hover for a tooltip. */
export function Example() {
  const saved = signal(false);
  const size = signal('Middle');
  const scale = () => (size() === 'Small' ? 'small' : size() === 'Large' ? 'large' : 'middle');
  const action = signal('Save for later');
  return (
    <Flexbox align="center" gap={16}>
      <Flexbox align="center">
        <Segmented options={['Small', 'Middle', 'Large']} value={size()} onChange={size.set} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={10}>
        <ActionIcon
          active={saved()}
          icon={saved() ? BookmarkCheck : Bookmark}
          size={scale()}
          title={saved() ? 'Remove bookmark' : 'Bookmark'}
          onClick={() => {
            saved.set(!saved());
            action.set(saved() ? 'Bookmarked' : 'Save for later');
          }}
        />
        <ActionIcon
          icon={Pencil}
          size={scale()}
          title="Edit"
          variant="filled"
          onClick={() => action.set('Edit selected')}
        />
        <ActionIcon
          icon={Copy}
          size={scale()}
          title="Copy"
          variant="outlined"
          onClick={() => action.set('Copy selected')}
        />
        <ActionIcon danger disabled icon={Trash} size={scale()} title="Delete" />
      </Flexbox>
      <Text type="secondary">{action()}</Text>
    </Flexbox>
  );
}
