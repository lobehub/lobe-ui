import { Flexbox, Pagination, Text } from 'lobe-ui';
import { signal } from 'nsh';

/** Navigate pages of records while keeping the current range in sync. */
export function Example() {
  const page = signal(1);
  const size = signal(10);
  return (
    <Flexbox align="center" gap={16}>
      <Text>
        Results {(page() - 1) * size() + 1}–{Math.min(page() * size(), 78)} of 78
      </Text>
      <Pagination
        current={page()}
        pageSize={size()}
        style={{ marginHorizontal: -10 }}
        total={78}
        onChange={(next, count) => {
          page.set(next);
          size.set(count);
        }}
      />
    </Flexbox>
  );
}
