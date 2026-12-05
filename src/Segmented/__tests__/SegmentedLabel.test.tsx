import { cleanup, render, screen } from '@testing-library/react';

import Segmented from '../Segmented';

afterEach(cleanup);

describe('Segmented label', () => {
  test('names the group and sits above it', () => {
    const { container } = render(<Segmented label="Range" options={['Day', 'Week']} />);
    expect(screen.getByRole('group', { name: 'Range' })).toBeTruthy();
    expect((container.firstElementChild as HTMLElement).className).toContain(
      'lobe-segmented__field',
    );
  });

  test('without a label the group is the root', () => {
    const { container } = render(<Segmented options={['Day', 'Week']} />);
    expect((container.firstElementChild as HTMLElement).getAttribute('role')).toBe('group');
  });
});
