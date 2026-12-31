import { Button, type ButtonVariant, Flexbox, Segmented, Switch, Text } from '@lobehub/ui';
import { Plus, RotateCcw, Trash } from 'lucide-react';
import { useState } from 'react';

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

export function Example() {
  const [count, setCount] = useState(3);
  const [danger, setDanger] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [last, setLast] = useState('');
  const [size, setSize] = useState('Middle');
  const scale = () => (size === 'Large' ? 'large' : size === 'Small' ? 'small' : 'middle');
  return (
    <Flexbox align="center" gap={20}>
      <Flexbox align="center">
        <Segmented options={['Small', 'Middle', 'Large']} value={size} onChange={setSize} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={10} wrap="wrap">
        <Button icon={Plus} size={scale()} variant="primary" onClick={() => setCount((n) => n + 1)}>
          Add item
        </Button>
        <Button icon={RotateCcw} size={scale()} onClick={() => setCount(0)}>
          Reset
        </Button>
        <Button
          disabled={!count}
          icon={Trash}
          size={scale()}
          variant="destructive"
          onClick={() => setCount((n) => n - 1)}
        >
          Remove
        </Button>
      </Flexbox>
      <Text type="secondary">{count} items</Text>
      <Flexbox horizontal gap={18} justify="center">
        <Switch checked={danger} label="Danger" onChange={setDanger} />
        <Switch checked={disabled} label="Disabled" onChange={setDisabled} />
      </Flexbox>
      <Flexbox horizontal align="center" gap={12} justify="center" wrap="wrap">
        {variants.map((variant) => (
          <Button
            danger={danger}
            disabled={disabled}
            key={variant}
            size={scale()}
            variant={variant}
            onClick={() => setLast(variant)}
          >
            {variant}
          </Button>
        ))}
      </Flexbox>
      {!!last && <Text type="secondary">Last action · {last}</Text>}
    </Flexbox>
  );
}
