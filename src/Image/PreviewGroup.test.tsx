import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { useEffect } from 'react';

import Image from './Image';
import PreviewGroup, { usePreviewGroupContext } from './PreviewGroup';
import { renderWithMotion } from './viewer/testUtils';

vi.mock('@/styles/css', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/styles/css')>();
  return {
    ...actual,
    createStaticStyles: vi.fn((fn: any) => {
      const result = fn({ css: () => '', cssVar: new Proxy({}, { get: () => '' }) });
      return new Proxy(result, { get: (_target, key) => String(key) });
    }),
  };
});

type PreviewGroupContext = ReturnType<typeof usePreviewGroupContext>;

const Reporter = ({ onEntries }: { onEntries: (entries: string[]) => void }) => {
  const group = usePreviewGroupContext();
  useEffect(() => {
    onEntries(group?.getEntries().map((entry) => entry.src) ?? []);
  });
  return null;
};

const Harness = ({ onReady }: { onReady: (context: PreviewGroupContext) => void }) => {
  const group = usePreviewGroupContext();
  useEffect(() => {
    onReady(group);
  }, [group, onReady]);
  return null;
};

describe('PreviewGroup', () => {
  it('sorts entries by DOM order at read time, independent of registration order', () => {
    let context: PreviewGroupContext;
    render(
      <PreviewGroup>
        <Harness
          onReady={(ctx) => {
            context = ctx;
          }}
        />
      </PreviewGroup>,
    );

    const elementA = document.createElement('img');
    const elementB = document.createElement('img');
    document.body.append(elementB, elementA);

    let unregisterA: () => void = () => {};
    act(() => {
      unregisterA = context!.register({ getElement: () => elementA, id: 'a', src: 'a' });
      context!.register({ getElement: () => elementB, id: 'b', src: 'b' });
    });

    expect(context!.getEntries().map((entry) => entry.src)).toEqual(['b', 'a']);

    act(() => unregisterA());
    expect(context!.getEntries().map((entry) => entry.src)).toEqual(['b']);

    elementA.remove();
    elementB.remove();
  });

  it('unregisters an Image entry when it unmounts', () => {
    const onEntries = vi.fn();
    const { rerender } = render(
      <PreviewGroup>
        <Image alt="a" src="https://example.com/a.png" />
        <Image alt="b" src="https://example.com/b.png" />
        <Reporter onEntries={onEntries} />
      </PreviewGroup>,
    );

    expect(onEntries.mock.calls.at(-1)?.[0]).toEqual([
      'https://example.com/a.png',
      'https://example.com/b.png',
    ]);

    rerender(
      <PreviewGroup>
        <Image alt="b" src="https://example.com/b.png" />
        <Reporter onEntries={onEntries} />
      </PreviewGroup>,
    );

    expect(onEntries.mock.calls.at(-1)?.[0]).toEqual(['https://example.com/b.png']);
  });

  it('provides no context when enable is false', () => {
    let context: PreviewGroupContext = null;
    render(
      <PreviewGroup enable={false}>
        <Harness
          onReady={(ctx) => {
            context = ctx;
          }}
        />
      </PreviewGroup>,
    );

    expect(context).toBeNull();
  });

  it('opens a gallery of the group images in DOM order at the clicked one', async () => {
    renderWithMotion(
      <PreviewGroup>
        <Image alt="a" src="https://example.com/a.png" />
        <Image alt="b" src="https://example.com/b.png" />
        <Image alt="c" src="https://example.com/c.png" />
      </PreviewGroup>,
    );

    fireEvent.click(screen.getByAltText('b'));

    const dialog = await screen.findByRole('dialog');
    expect(dialog.getAttribute('aria-label')).toBe('b');
    expect(within(dialog).getByText('2 / 3')).toBeTruthy();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Next' }));

    expect(await within(dialog).findByText('3 / 3')).toBeTruthy();
    expect(dialog.getAttribute('aria-label')).toBe('c');
  });

  it("reports the open state to the opened image's own onOpenChange", async () => {
    const onOpenA = vi.fn();
    const onOpenB = vi.fn();
    renderWithMotion(
      <PreviewGroup>
        <Image alt="a" preview={{ onOpenChange: onOpenA }} src="https://example.com/a.png" />
        <Image alt="b" preview={{ onOpenChange: onOpenB }} src="https://example.com/b.png" />
      </PreviewGroup>,
    );

    fireEvent.click(screen.getByAltText('a'));
    await screen.findByRole('dialog');

    expect(onOpenA).toHaveBeenCalledWith(true);
    expect(onOpenB).not.toHaveBeenCalled();
  });
});
