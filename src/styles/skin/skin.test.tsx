import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';

import { SkinProvider, useSkin } from './index';

const probeStyles = stylex.create({
  a: { color: 'red' },
  b: { color: 'blue' },
});

const Probe = (raw: { label?: string; size?: 'small' | 'large' }) => {
  const [props, slots] = useSkin('tag', raw as never);
  return (
    <span data-size={(props as { size?: string }).size} data-slot={slots.root ? 'yes' : 'no'}>
      {(props as { label?: string }).label}
    </span>
  );
};

describe('useSkin', () => {
  afterEach(cleanup);

  test('without a provider the props pass through and no slot style is set', () => {
    const { container } = render(<Probe label="a" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.dataset.size).toBeUndefined();
    expect(el.dataset.slot).toBe('no');
  });

  test('skin props fill only what the caller left undefined', () => {
    const { container, rerender } = render(
      <SkinProvider skin={{ tag: { props: { size: 'large' } as never } }}>
        <Probe />
      </SkinProvider>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('large');

    rerender(
      <SkinProvider skin={{ tag: { props: { size: 'large' } as never } }}>
        <Probe size="small" />
      </SkinProvider>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('small');
  });

  test('skin props may depend on the caller props', () => {
    const { container } = render(
      <SkinProvider
        skin={{
          tag: { props: ((p: { label?: string }) => (p.label ? { size: 'large' } : {})) as never },
        }}
      >
        <Probe label="x" />
      </SkinProvider>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('large');
  });

  test('slot styles are computed from the merged props', () => {
    const styles = vi.fn((p: { size?: string }) => ({
      root: p.size === 'large' ? probeStyles.a : probeStyles.b,
    }));
    render(
      <SkinProvider skin={{ tag: { props: { size: 'large' } as never, styles: styles as never } }}>
        <Probe />
      </SkinProvider>,
    );
    expect(styles).toHaveBeenCalledWith(expect.objectContaining({ size: 'large' }));
  });

  test('a nested provider replaces only the components it names', () => {
    const { container } = render(
      <SkinProvider skin={{ tag: { props: { size: 'large' } as never } }}>
        <SkinProvider skin={{ steps: {} }}>
          <Probe />
        </SkinProvider>
      </SkinProvider>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('large');
  });
});
