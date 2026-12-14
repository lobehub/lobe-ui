import { render, screen } from '@testing-library/react';

import StatCard from '../StatCard/StatCard';
import MetricStrip from './MetricStrip';

const items = [
  { delta: '+1%', direction: 'up' as const, label: 'Users', value: '10' },
  { label: 'Errors', value: '2' },
];

describe('MetricStrip', () => {
  test('joined renders one card, split renders one card per item', () => {
    const joined = render(<MetricStrip items={items} />);
    expect(joined.container.childElementCount).toBe(1);
    expect(joined.container.querySelectorAll('[class]').length).toBeGreaterThan(2);
    joined.unmount();

    const split = render(<MetricStrip items={items} variant="split" />);
    expect(split.container.firstElementChild!.childElementCount).toBe(2);
    expect(screen.getByText('Users')).toBeTruthy();
  });

  test('StatCard renders the same item markup as a split strip item', () => {
    const strip = render(<MetricStrip items={[items[0]]} variant="split" />);
    const stripItem = strip.container.firstElementChild!.firstElementChild!.innerHTML;
    strip.unmount();

    const card = render(<StatCard delta="+1%" direction="up" label="Users" value="10" />);
    const cardItem = card.container.firstElementChild!.innerHTML;
    expect(cardItem).toContain('lobe-dashboard-stat-card__cell');
    expect(cardItem.replaceAll('lobe-dashboard-stat-card__', 'lobe-dashboard-metric-strip__')).toBe(
      stripItem,
    );
  });

  test('valueTone marks the figure, and success is one of the tones', () => {
    const { container } = render(
      <MetricStrip
        items={[
          { label: 'Errors', value: '37', valueTone: 'danger' },
          { label: 'Uptime', value: '99.98%', valueTone: 'success' },
        ]}
      />,
    );
    const tones = [
      ...container.querySelectorAll<HTMLElement>('.lobe-dashboard-metric-strip__value'),
    ].map((value) => value.dataset.tone);
    expect(tones).toEqual(['danger', 'success']);
  });

  test('size="small" marks the strip and columns fix the count', () => {
    const { container } = render(<MetricStrip columns={4.6} items={items} size="small" />);
    const strip = container.firstElementChild as HTMLElement;
    expect(strip.dataset.size).toBe('small');
    const grid = container.querySelector<HTMLElement>('.lobe-dashboard-metric-strip__grid')!;
    expect(grid.style.getPropertyValue('--metric-columns')).toBe('4');
  });

  test('deltaIcon prefixes each delta with an arrow for its direction', () => {
    const { container } = render(
      <MetricStrip
        deltaIcon
        items={[
          { delta: '+1%', direction: 'up', label: 'A', value: '1' },
          { delta: '-1%', direction: 'down', label: 'B', value: '2' },
        ]}
      />,
    );
    const icons = container.querySelectorAll('.lobe-dashboard-metric-strip__delta-icon');
    expect(icons).toHaveLength(2);
    expect(icons[0].classList).toContain('lucide-arrow-up-right');
    expect(icons[1].classList).toContain('lucide-arrow-down-right');
  });

  test('without deltaIcon a delta has no arrow', () => {
    const { container } = render(<MetricStrip items={items} />);
    expect(container.querySelector('.lobe-dashboard-metric-strip__delta svg')).toBeNull();
  });

  test('inferDirection reads a missing direction from the sign', () => {
    const deltas = [
      { delta: '+8.1%', label: 'A', value: '1' },
      { delta: '-0.3%', label: 'B', value: '2' },
      { delta: 3, label: 'C', value: '3' },
      { delta: '-2%', direction: 'flat' as const, label: 'D', value: '4' },
    ];
    const directions = (container: HTMLElement) =>
      [...container.querySelectorAll<HTMLElement>('.lobe-dashboard-metric-strip__delta')].map(
        (el) => el.dataset.direction,
      );
    const inferred = render(<MetricStrip inferDirection items={deltas} />);
    expect(directions(inferred.container)).toEqual(['up', 'down', 'up', 'flat']);
    inferred.unmount();
    const plain = render(<MetricStrip items={deltas} />);
    expect(directions(plain.container)).toEqual(['flat', 'flat', 'flat', 'flat']);
  });

  test('valueRender renders each figure inside the value element', () => {
    const { container } = render(
      <MetricStrip items={items} valueRender={(value) => <b>{`#${value}`}</b>} />,
    );
    const values = container.querySelectorAll('.lobe-dashboard-metric-strip__value');
    expect([...values].map((el) => el.innerHTML)).toEqual(['<b>#10</b>', '<b>#2</b>']);
  });

  test('StatCard takes deltaIcon, inferDirection and valueRender', () => {
    const { container } = render(
      <StatCard
        deltaIcon
        inferDirection
        delta="-4%"
        label="Churn"
        value={12}
        valueRender={(value) => `${value} pts`}
      />,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.direction).toBe('down');
    expect(container.querySelector('.lobe-dashboard-stat-card__delta-icon')).not.toBeNull();
    expect(screen.getByText('12 pts').className).toContain('lobe-dashboard-stat-card__value');
  });

  test('a default strip keeps fitting columns and carries no size attribute', () => {
    const { container } = render(<MetricStrip items={items} />);
    expect((container.firstElementChild as HTMLElement).dataset.size).toBeUndefined();
    const grid = container.querySelector<HTMLElement>('.lobe-dashboard-metric-strip__grid')!;
    expect(grid.style.getPropertyValue('--metric-columns')).toBe('');
  });
});
