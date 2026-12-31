import { ButtonGroup, Flexbox, Statistic } from 'lobe-ui';
import { signal } from 'nsh';

/** Switch between mutually exclusive actions in a compact group. */
export function Example() {
  const range = signal('Week');
  return (
    <Flexbox align="center" gap={14}>
      <ButtonGroup options={['Day', 'Week', 'Month']} value={range()} onChange={range.set} />
      <Statistic
        title={'Views this ' + range().toLowerCase()}
        value={range() === 'Day' ? 240 : range() === 'Week' ? 1650 : 7140}
      />
    </Flexbox>
  );
}
