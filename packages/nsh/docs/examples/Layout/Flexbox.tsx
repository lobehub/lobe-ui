import { Flexbox, Segmented, Tag } from 'lobe-ui';
import { signal } from 'nsh';

/** Arrange a row or column and distribute the space between items. */
export function Example() {
  const axis = signal('Row');
  return (
    <Flexbox gap={14}>
      <Segmented options={['Row', 'Column']} value={axis()} onChange={axis.set} />
      <Flexbox gap={10} horizontal={axis() === 'Row'}>
        <Tag color="info">Design</Tag>
        <Tag color="success">Build</Tag>
        <Tag color="warning">Review</Tag>
      </Flexbox>
    </Flexbox>
  );
}
