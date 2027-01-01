import { ButtonGroup, Flexbox, Statistic } from '@lobehub/ui';
import { useState } from 'react';

export function Example() {
  const [range, setRange] = useState('Week');
  return (
    <Flexbox align="center" gap={14}>
      <ButtonGroup options={['Day', 'Week', 'Month']} value={range} onChange={setRange} />
      <Statistic
        title={'Views this ' + range.toLowerCase()}
        value={range === 'Day' ? 240 : range === 'Week' ? 1650 : 7140}
      />
    </Flexbox>
  );
}
