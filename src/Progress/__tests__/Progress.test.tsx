import { cleanup, render, screen } from '@testing-library/react';

import Progress from '../Progress';

describe('Progress', () => {
  afterEach(cleanup);

  test('renders the line variant with a label and percent value', () => {
    render(<Progress label="Uploading" percent={62} />);

    expect(screen.getByText('Uploading')).toBeTruthy();
    expect(screen.getByText('62%')).toBeTruthy();
  });

  test('clamps percent to the 0-100 range', () => {
    const { rerender } = render(<Progress percent={150} />);
    expect(screen.getByText('100%')).toBeTruthy();

    rerender(<Progress percent={-20} />);
    expect(screen.getByText('0%')).toBeTruthy();
  });

  test('hides the info row when showInfo is false and no label is set', () => {
    const { container } = render(<Progress percent={50} showInfo={false} />);

    expect(screen.queryByText('50%')).toBeNull();
    expect(container.querySelectorAll('div').length).toBeGreaterThan(0);
  });

  test('renders a custom format', () => {
    render(<Progress format={(p) => `${p} done`} percent={40} />);

    expect(screen.getByText('40 done')).toBeTruthy();
  });

  test('shows a check icon instead of the number on success', () => {
    const { container } = render(<Progress percent={100} status="success" />);

    expect(screen.queryByText('100%')).toBeNull();
    expect(container.querySelector('svg')).toBeTruthy();
  });

  test('shows a cross icon instead of the number on exception', () => {
    const { container } = render(<Progress percent={33} status="exception" />);

    expect(screen.queryByText('33%')).toBeNull();
    expect(container.querySelector('svg')).toBeTruthy();
  });

  test('renders the segments variant with the correct filled cell count', () => {
    const { container } = render(<Progress percent={50} segments={10} variant="segments" />);

    const cells = container.querySelectorAll('.lobe-progress__segment');
    const filled = container.querySelectorAll('.lobe-progress__segment[data-filled]');
    expect(cells.length).toBe(10);
    expect(filled.length).toBe(5);
  });

  test('renders the inset variant as a filled pill and a remaining pill', () => {
    const { container } = render(<Progress percent={70} variant="inset" />);

    const split = container.querySelector('[role="progressbar"] > div')!;
    expect(split.children).toHaveLength(2);
    expect((split.children[0] as HTMLElement).style.width).toMatch(/0\.7.*100% - 3px/);
    expect((split.children[0] as HTMLElement).style.minWidth).toBe('');
    expect(getComputedStyle(split.children[0]).minWidth).toBe('8px');
  });

  test('drops the remaining pill at 100% and the filled pill at 0% in the inset variant', () => {
    const { container, rerender } = render(<Progress percent={100} variant="inset" />);
    const split = () => container.querySelector('[role="progressbar"] > div')!;

    expect(split().children).toHaveLength(1);
    expect((split().children[0] as HTMLElement).style.width).toBe('100%');

    rerender(<Progress percent={0} variant="inset" />);
    expect(split().children).toHaveLength(1);
    expect((split().children[0] as HTMLElement).style.width).toBe('');
  });

  test('renders the circle type with an svg ring and centered info', () => {
    render(<Progress percent={62} type="circle" />);

    expect(screen.getByText('62%')).toBeTruthy();
  });

  test('renders circle sizes as pixel diameters', () => {
    const { container } = render(<Progress percent={50} size="small" type="circle" />);

    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('20');
  });

  test('renders a numeric line size as the track height', () => {
    const { container } = render(<Progress percent={50} size={10} />);

    const track = container.querySelector('div[style*="height: 10px"]');
    expect(track).toBeTruthy();
  });

  test('applies strokeColor to the bar', () => {
    const { container } = render(<Progress percent={50} strokeColor="rgb(124, 77, 255)" />);

    const bar = container.querySelector('div[style*="rgb(124, 77, 255)"]');
    expect(bar).toBeTruthy();
  });

  test('sets the displayName', () => {
    expect(Progress.displayName).toBe('Progress');
  });

  test('exposes progressbar aria attributes on the line variant', () => {
    render(<Progress format={(p) => `${p} done`} percent={62} />);

    const root = screen.getByRole('progressbar');
    expect(root.getAttribute('aria-valuemin')).toBe('0');
    expect(root.getAttribute('aria-valuemax')).toBe('100');
    expect(root.getAttribute('aria-valuenow')).toBe('62');
    expect(root.getAttribute('aria-valuetext')).toBe('62 done');
  });

  test('gives the segments container flex: 1 so it fills the row', () => {
    const { container } = render(<Progress percent={50} variant="segments" />);

    const segmentsEl = container.querySelector('div > div');
    expect(segmentsEl && getComputedStyle(segmentsEl).flex).toBe('1 1 0%');
  });

  test('hides the centered info on small circles', () => {
    render(<Progress percent={62} size="small" type="circle" />);

    expect(screen.queryByText('62%')).toBeNull();
  });

  test('shows the centered info once the circle reaches 40px', () => {
    render(<Progress percent={62} size={40} type="circle" />);

    expect(screen.getByText('62%')).toBeTruthy();
  });

  test.each([
    [40, '12px'],
    [56, '14px'],
    [120, '24px'],
  ])('scales the centered info with a %ipx circle so it stays inside the ring', (size, font) => {
    render(
      <Progress format={(v) => `${v.toFixed(1)}%`} percent={62.5} size={size} type="circle" />,
    );

    expect(screen.getByText('62.5%').style.fontSize).toBe(font);
  });

  test('renders a caption under the line bar', () => {
    const { container } = render(<Progress caption="72 GB of 100 GB" percent={72} />);

    const caption = screen.getByText('72 GB of 100 GB');
    expect(caption.classList).toContain('lobe-progress__caption');
    expect(container.querySelector('.lobe-progress__track')?.nextElementSibling).toBe(caption);
  });

  test('renders label and caption beside the ring on the circle type', () => {
    const { container } = render(
      <Progress caption="68 of 100" label="Sprint" percent={68} type="circle" />,
    );

    const meta = container.querySelector('.lobe-progress__meta')!;
    expect(meta.previousElementSibling?.classList).toContain('lobe-progress__ring');
    expect(meta.textContent).toBe('Sprint68 of 100');
  });

  test('keeps the number on success and exception when showStatusIcon is false', () => {
    const { container, rerender } = render(
      <Progress percent={100} showStatusIcon={false} status="success" />,
    );
    expect(screen.getByText('100%')).toBeTruthy();
    expect(container.querySelector('svg')).toBeNull();

    rerender(<Progress percent={33} showStatusIcon={false} status="exception" />);
    expect(screen.getByText('33%')).toBeTruthy();
  });

  test('strokeWidth sets the ring thickness and lets it reach the box edge', () => {
    const { container } = render(<Progress percent={50} size={76} strokeWidth={7} type="circle" />);

    const circle = container.querySelector('circle')!;
    expect(circle.getAttribute('stroke-width')).toBe('7');
    expect(circle.getAttribute('r')).toBe('34.5');
  });

  test('exposes progressbar aria attributes on the circle type', () => {
    render(<Progress percent={33} type="circle" />);

    const root = screen.getByRole('progressbar');
    expect(root.getAttribute('aria-valuenow')).toBe('33');
    expect(root.getAttribute('aria-valuemin')).toBe('0');
    expect(root.getAttribute('aria-valuemax')).toBe('100');
  });
});
