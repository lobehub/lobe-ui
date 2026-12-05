import { cleanup, render } from '@testing-library/react';

import Skeleton from '..';

describe('Skeleton', () => {
  afterEach(cleanup);

  test('renders an animated block sized by width/height/radius', () => {
    const { container } = render(<Skeleton height={16} radius={8} width="60%" />);
    const block = container.firstElementChild as HTMLElement;

    expect(block.tagName).toBe('DIV');
    expect(block.style.height).toBe('16px');
    expect(block.style.width).toBe('60%');
    expect(block.style.borderRadius).toBe('8px');
    expect(block.className).not.toBe('');
  });

  test('keeps the default size in the stylesheet so global CSS can override it', () => {
    const { container, rerender } = render(<Skeleton />);
    const block = () => container.firstElementChild as HTMLElement;

    expect(block().classList.contains('lobe-skeleton')).toBe(true);
    expect(block().style.height).toBe('');
    expect(block().style.width).toBe('');
    expect(getComputedStyle(block()).height).toBe('1em');
    expect(getComputedStyle(block()).width).toBe('100%');

    rerender(<Skeleton height={20} />);
    expect(block().style.height).toBe('20px');
  });

  test('type="text" draws lines, the last at 60%', () => {
    const { container } = render(<Skeleton lines={4} type="text" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.type).toBe('text');
    expect(root.getAttribute('aria-hidden')).toBe('true');
    const lines = [...root.querySelectorAll<HTMLElement>('.lobe-skeleton__line')];
    expect(lines).toHaveLength(4);
    expect(lines.at(-1)!.style.width).toBe('60%');
    expect(lines[0].style.width).toBe('100%');
  });

  test('type="card" draws an avatar and three lines', () => {
    const { container } = render(<Skeleton type="card" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.type).toBe('card');
    expect(root.querySelectorAll('.lobe-skeleton__avatar')).toHaveLength(1);
    expect(root.querySelectorAll('.lobe-skeleton__body .lobe-skeleton__line')).toHaveLength(3);
  });

  test('type="chart" draws seven bars sized in percent', () => {
    const { container } = render(<Skeleton type="chart" />);
    const bars = container.querySelectorAll<HTMLElement>('.lobe-skeleton__bar');
    expect(bars).toHaveLength(7);
    expect(bars[0].style.height).toBe('40%');
  });

  test('a block has no parts and no type attribute', () => {
    const { container } = render(<Skeleton height={16} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.type).toBeUndefined();
    expect(root.children).toHaveLength(0);
  });

  test('animated picks fade by default, sweep on request and nothing when false', () => {
    const cls = (node: HTMLElement) => node.className;
    const { container, rerender } = render(<Skeleton animated={false} />);
    const still = cls(container.firstElementChild as HTMLElement);

    rerender(<Skeleton />);
    const fade = cls(container.firstElementChild as HTMLElement);

    rerender(<Skeleton animated="fade" />);
    expect(cls(container.firstElementChild as HTMLElement)).toBe(fade);

    rerender(<Skeleton animated="sweep" />);
    const sweep = cls(container.firstElementChild as HTMLElement);

    expect(new Set([still, fade, sweep]).size).toBe(3);
  });

  test('Text renders one row by default and shortens the last of many', () => {
    const { container, rerender } = render(<Skeleton.Text />);
    expect(container.firstElementChild!.children).toHaveLength(1);

    rerender(<Skeleton.Text rows={3} />);
    const rows = [...container.firstElementChild!.children] as HTMLElement[];
    expect(rows.map((r) => r.style.width)).toEqual(['', '', '']);
    expect(rows.map((r) => getComputedStyle(r).width)).toEqual(['100%', '100%', '66%']);
    expect(rows.every((r) => r.classList.contains('lobe-skeleton-text__row'))).toBe(true);
  });

  test('Text honours per-row widths and falls back to the last one', () => {
    const { container } = render(<Skeleton.Text rows={4} width={['100%', '80%']} />);
    const rows = [...container.firstElementChild!.children] as HTMLElement[];
    expect(rows.map((r) => r.style.width)).toEqual(['100%', '80%', '80%', '80%']);
  });

  test('Avatar is square by default and round when asked', () => {
    const { container, rerender } = render(<Skeleton.Avatar size={32} />);
    const avatar = container.firstElementChild as HTMLElement;
    expect(avatar.style.height).toBe('32px');
    expect(avatar.style.width).toBe('32px');
    expect(avatar.style.borderRadius).toBe('');

    rerender(<Skeleton.Avatar shape="circle" size={32} />);
    const circle = container.firstElementChild as HTMLElement;
    expect(circle.style.borderRadius).toBe('');
    expect(getComputedStyle(circle).borderRadius).toBe('50%');
    expect(circle.getAttribute('data-shape')).toBe('circle');

    rerender(<Skeleton.Avatar />);
    const fallback = container.firstElementChild as HTMLElement;
    expect(fallback.style.width).toBe('');
    expect(getComputedStyle(fallback).width).toBe('40px');
  });
});
