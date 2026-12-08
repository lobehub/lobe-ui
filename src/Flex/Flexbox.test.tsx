import { cleanup, render } from '@testing-library/react';

import Block from '@/Block';

import Center from './Center';
import Flexbox from './Flexbox';

afterEach(cleanup);

describe('Flexbox padding, nesting, and visibility', () => {
  it('passes 1-to-4 value padding strings to --lobe-flex-padding without logical modifier classes', () => {
    for (const value of [16, '12px 16px', '8px 24px 24px', '4px 8px 12px 16px'] as const) {
      const { container } = render(<Flexbox padding={value} />);
      const el = container.firstElementChild as HTMLElement;
      const expected = typeof value === 'number' ? `${value}px` : value;

      expect(el.style.getPropertyValue('--lobe-flex-padding')).toBe(expected);
      expect(el.style.getPropertyValue('--lobe-flex-padding-inline')).toBe('');
      expect(el.style.getPropertyValue('--lobe-flex-padding-block')).toBe('');
      expect(el.classList.contains('lobe-flex-padding-inline')).toBe(false);
      expect(el.classList.contains('lobe-flex-padding-block')).toBe(false);
      cleanup();
    }
  });

  it('adds logical padding modifier classes only on elements that specify paddingInline or paddingBlock', () => {
    const { getByTestId } = render(
      <Flexbox data-testid="parent" padding={8} paddingBlock={12} paddingInline={24}>
        <Flexbox data-testid="child-default" />
        <Flexbox data-testid="child-shorthand" padding="4px 10px 16px" />
        <Flexbox data-testid="child-inline" paddingInline={6} />
      </Flexbox>,
    );

    const parent = getByTestId('parent');
    expect(parent.classList.contains('lobe-flex-padding-inline')).toBe(true);
    expect(parent.classList.contains('lobe-flex-padding-block')).toBe(true);
    expect(parent.style.getPropertyValue('--lobe-flex-padding')).toBe('8px');
    expect(parent.style.getPropertyValue('--lobe-flex-padding-inline')).toBe('24px');
    expect(parent.style.getPropertyValue('--lobe-flex-padding-block')).toBe('12px');

    const childDefault = getByTestId('child-default');
    expect(childDefault.classList.contains('lobe-flex-padding-inline')).toBe(false);
    expect(childDefault.classList.contains('lobe-flex-padding-block')).toBe(false);
    expect(childDefault.style.getPropertyValue('--lobe-flex-padding')).toBe('');
    expect(childDefault.style.getPropertyValue('--lobe-flex-padding-inline')).toBe('');
    expect(childDefault.style.getPropertyValue('--lobe-flex-padding-block')).toBe('');

    const childShorthand = getByTestId('child-shorthand');
    expect(childShorthand.classList.contains('lobe-flex-padding-inline')).toBe(false);
    expect(childShorthand.classList.contains('lobe-flex-padding-block')).toBe(false);
    expect(childShorthand.style.getPropertyValue('--lobe-flex-padding')).toBe('4px 10px 16px');

    const childInline = getByTestId('child-inline');
    expect(childInline.classList.contains('lobe-flex-padding-inline')).toBe(true);
    expect(childInline.classList.contains('lobe-flex-padding-block')).toBe(false);
    expect(childInline.style.getPropertyValue('--lobe-flex-padding-inline')).toBe('6px');
  });

  it('applies the hidden modifier class when visible is false', () => {
    const { getByTestId } = render(
      <>
        <Flexbox data-testid="shown" />
        <Flexbox data-testid="hidden" visible={false} />
      </>,
    );

    expect(getByTestId('shown').classList.contains('lobe-flex-hidden')).toBe(false);
    expect(getByTestId('hidden').classList.contains('lobe-flex-hidden')).toBe(true);
  });

  it('preserves multi-value padding behavior for Center and Block', () => {
    const { getByTestId } = render(
      <>
        <Center data-testid="center" padding="8px 24px 24px" />
        <Block data-testid="block" padding="12px 16px" />
      </>,
    );

    const center = getByTestId('center');
    expect(center.style.getPropertyValue('--lobe-flex-padding')).toBe('8px 24px 24px');
    expect(center.classList.contains('lobe-flex-padding-inline')).toBe(false);
    expect(center.classList.contains('lobe-flex-padding-block')).toBe(false);

    const block = getByTestId('block');
    expect(block.style.getPropertyValue('--lobe-flex-padding')).toBe('12px 16px');
    expect(block.classList.contains('lobe-flex-padding-inline')).toBe(false);
    expect(block.classList.contains('lobe-flex-padding-block')).toBe(false);
  });
});
