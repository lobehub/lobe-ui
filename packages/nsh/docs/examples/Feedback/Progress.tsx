import { Center, Flexbox, Progress, Slider } from 'lobe-ui';
import { signal } from 'nsh';

/** Display completion as a bar or a circular indicator. */
export function Example() {
  const value = signal(68);
  return (
    <Flexbox gap={18}>
      <Center>
        <Progress percent={value()} size={72} type="circle" />
      </Center>
      <Progress label="Uploading" percent={value()} />
      <Slider value={value()} onChange={value.set} />
    </Flexbox>
  );
}
