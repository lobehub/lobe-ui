import { cleanup, render, screen } from '@testing-library/react';

import Steps from '../Steps';

describe('Steps time and indicatorRender', () => {
  afterEach(cleanup);

  test('shows an item time at the end of its title row', () => {
    const { container } = render(
      <Steps items={[{ time: 'Oct 14', title: 'Ordered' }]} orientation="vertical" />,
    );
    const time = screen.getByText('Oct 14');
    expect(time.className).toContain('lobe-steps__time');
    expect(container.querySelector('.lobe-steps__head')?.contains(time)).toBe(true);
  });

  test('indicatorRender replaces the default indicator content but not an item icon', () => {
    const { container } = render(
      <Steps
        current={0}
        indicatorRender={({ index, status }) => `${status}-${index}`}
        items={[{ title: 'A' }, { icon: 'I', title: 'B' }]}
      />,
    );
    const indicators = [...container.querySelectorAll('.lobe-steps__indicator')];
    expect(indicators.map((el) => el.textContent)).toEqual(['process-0', 'I']);
  });
});
