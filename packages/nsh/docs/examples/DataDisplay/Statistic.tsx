import { Flexbox, Statistic } from 'lobe-ui';

/** Present a key metric with precision and a unit. */
export function Example() {
  return (
    <Flexbox horizontal align="center" gap={32} wrap="wrap">
      <Statistic title="Requests" value={14280} />
      <Statistic precision={2} suffix="%" title="Success rate" value={99.92} />
      <Statistic suffix="ms" title="Latency" value={86} />
    </Flexbox>
  );
}
