import { Button, type ButtonVariant, Flexbox, Segmented, Switch, Text } from 'lobe-ui';
import { Plus, RotateCcw, Trash } from 'lobe-ui/lucide';
import { signal } from 'nsh';

const variants: ButtonVariant[] = [
  'primary',
  'secondary',
  'outline',
  'dashed',
  'ghost',
  'text',
  'link',
  'destructive',
];

/** Compare all eight variants, change their size and try the danger and disabled states. */
export function Example() {
  const count = signal(3);
  const danger = signal(false);
  const disabled = signal(false);
  const last = signal('');
  const size = signal('Middle');
  const scale = () => (size() === 'Large' ? 'large' : size() === 'Small' ? 'small' : 'middle');
  return (
    <Flexbox align="center" gap={20}>
      <Flexbox align="center">
        <Segmented options={['Small', 'Middle', 'Large']} value={size()} onChange={size.set} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={10} wrap="wrap">
        <Button
          icon={Plus}
          size={scale()}
          variant="primary"
          onClick={() => count.update((n) => n + 1)}
        >
          Add item
        </Button>
        <Button icon={RotateCcw} size={scale()} onClick={() => count.set(0)}>
          Reset
        </Button>
        <Button
          disabled={!count()}
          icon={Trash}
          size={scale()}
          variant="destructive"
          onClick={() => count.update((n) => n - 1)}
        >
          Remove
        </Button>
      </Flexbox>
      <Text type="secondary">{count()} items</Text>
      <Flexbox horizontal gap={18} justify="center">
        <Switch checked={danger()} label="Danger" onChange={danger.set} />
        <Switch checked={disabled()} label="Disabled" onChange={disabled.set} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={12} justify="center" wrap="wrap">
        <Each of={variants}>
          {(variant) => (
            <Button
              danger={danger()}
              disabled={disabled()}
              size={scale()}
              variant={variant()}
              onClick={() => last.set(variant())}
            >
              {variant()}
            </Button>
          )}
        </Each>
      </Flexbox>
      {!!last() && <Text type="secondary">Last action · {last()}</Text>}
    </Flexbox>
  );
}
