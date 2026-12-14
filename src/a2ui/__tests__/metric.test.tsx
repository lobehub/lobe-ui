import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { TrendingUp } from 'lucide-react';

import { A2uiScope } from '@/a2ui';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import MetricStrip from '@/dashboard/MetricStrip/MetricStrip';
import StatCard from '@/dashboard/StatCard/StatCard';
import type { SkinStyle } from '@/styles/skin';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('StatCard in A2uiScope', () => {
  test('renders the Stat card: label, fitted figure, inferred delta arrow, caption, icon tile', () => {
    const { container } = render(
      <A2uiScope>
        <StatCard
          delta="-2.1%"
          hint="vs. last month"
          label="Revenue"
          mark={TrendingUp}
          value="$48.2k"
        />
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    expectStyled(root, a2uiStyles.card);
    expect(root.dataset.direction).toBe('down');
    const value = container.querySelector('.lobe-dashboard-stat-card__value')!;
    expect(value.textContent).toBe('$48.2k');
    expect(value.firstElementChild!.tagName).toBe('SPAN');
    const delta = container.querySelector<HTMLElement>('.lobe-dashboard-stat-card__delta')!;
    expect(delta.dataset.direction).toBe('down');
    expect(delta.textContent).toBe('-2.1%');
    expect(delta.querySelector('.lucide-arrow-down-right')).not.toBeNull();
    expect(screen.getByText('vs. last month')).toBeTruthy();
    expect(container.querySelector('.lobe-dashboard-stat-card__mark svg')).toBeTruthy();
  });

  test('valueTone tints the icon tile', () => {
    const { container } = render(
      <A2uiScope>
        <StatCard label="Errors" mark={TrendingUp} value="12" valueTone="danger" />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-dashboard-stat-card__mark'), a2uiToneSoft.negative);
  });

  test('valueTone="success" tints the icon tile with the positive tone', () => {
    const { container } = render(
      <A2uiScope>
        <StatCard label="Uptime" mark={TrendingUp} value="99.98%" valueTone="success" />
      </A2uiScope>,
    );
    expectStyled(container.querySelector('.lobe-dashboard-stat-card__mark'), a2uiToneSoft.positive);
  });

  test('each value tone colors the figure, not only the icon tile', () => {
    const figureColor = (tone: 'danger' | 'success' | 'warning', label: string) => {
      const { container, unmount } = render(
        <A2uiScope>
          <StatCard label={label} value="1" valueTone={tone} />
        </A2uiScope>,
      );
      const color = window.getComputedStyle(
        container.querySelector<HTMLElement>('.lobe-dashboard-stat-card__value')!,
      ).color;
      unmount();
      return color;
    };

    expect(figureColor('danger', 'Errors')).toContain('--lobe-color-error-text');
    expect(figureColor('success', 'Uptime')).toContain('--lobe-color-success-text');
    expect(figureColor('warning', 'Usage')).toContain('--lobe-color-warning-text');
  });

  test('outside the scope the card keeps the plain look', () => {
    const { container } = render(<StatCard delta="-2.1%" label="Revenue" value="$48.2k" />);
    const root = container.firstElementChild as HTMLElement;
    expect(classesOf(a2uiStyles.card).every((name) => root.classList.contains(name))).toBe(false);
    expect(container.querySelector('.lobe-dashboard-stat-card__delta svg')).toBeNull();
    expect(root.dataset.direction).toBe('flat');
  });
});

describe('MetricStrip in A2uiScope', () => {
  test('renders one card with a cell per item, formats numbers and infers directions', () => {
    const { container } = render(
      <A2uiScope>
        <MetricStrip
          items={[
            { delta: '+8.1%', label: 'Visitors', value: '84,210' },
            { delta: '0.0%', direction: 'flat', label: 'Signups', value: 2318 },
          ]}
        />
      </A2uiScope>,
    );
    expect(container.childElementCount).toBe(1);
    expectStyled(container.firstElementChild, a2uiStyles.card);
    expect(container.querySelectorAll('.lobe-dashboard-metric-strip__cell')).toHaveLength(2);
    expect(screen.getByText('2,318')).toBeTruthy();
    expect(container.querySelector('[data-direction="up"]')?.textContent).toBe('+8.1%');
    expect(container.querySelector('[data-direction="flat"]')?.textContent).toBe('0.0%');
  });

  test('a figure takes the success tone the item asks for', () => {
    const { container } = render(
      <A2uiScope>
        <MetricStrip items={[{ label: 'Uptime', value: '99.98%', valueTone: 'success' }]} />
      </A2uiScope>,
    );
    const value = container.querySelector<HTMLElement>('.lobe-dashboard-metric-strip__value')!;
    expect(value.dataset.tone).toBe('success');
    expect(window.getComputedStyle(value).color).toContain('--lobe-color-success-text');
  });

  test('a caller valueRender wins over the fitted figure', () => {
    render(
      <A2uiScope>
        <MetricStrip items={[{ label: 'A', value: 5 }]} valueRender={(v) => `v=${v}`} />
      </A2uiScope>,
    );
    expect(screen.getByText('v=5')).toBeTruthy();
  });
});
