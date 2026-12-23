import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { motion } from 'motion/react';
import { type ReactNode, useState } from 'react';

import ConfigProvider from '@/ConfigProvider';
import { cssVar } from '@/styles/stylex/cssVar.stylex';

import Button from '../Button';
import { buttonPaddingInline, buttonStyles } from '../index';
import type { ButtonProps } from '../type';

const getSpinner = (slot: Element | null) => slot?.firstElementChild?.firstElementChild ?? null;

const renderButton = (children: ReactNode) =>
  render(<ConfigProvider motion={motion}>{children}</ConfigProvider>);

describe('Button', () => {
  test.each([undefined, false])('does not mount an idle spinner when loading is %s', (loading) => {
    renderButton(<Button loading={loading}>Save</Button>);

    const slot = screen
      .getByRole('button', { name: 'Save' })
      .querySelector('.lobe-button__spinner');

    expect(slot).not.toBeNull();
    expect(slot?.getAttribute('aria-hidden')).toBe('true');
    expect(getSpinner(slot)).toBeNull();
  });

  test('stacks the spinner over a mounted icon across repeated changes', async () => {
    const content = (loading: boolean) => (
      <ConfigProvider motion={motion}>
        <Button icon={<span data-testid={'button-icon'} />} loading={loading}>
          Save
        </Button>
      </ConfigProvider>
    );
    const { rerender } = render(content(false));
    const slot = screen
      .getByRole('button', { name: 'Save' })
      .querySelector('.lobe-button__spinner');

    for (const loading of [false, true, false, true]) {
      await act(async () => rerender(content(loading)));

      expect(
        screen.getByRole('button', { name: 'Save' }).querySelector('.lobe-button__spinner'),
      ).toBe(slot);
      expect(slot?.getAttribute('aria-hidden')).toBe(String(!loading));
      expect(Boolean(getSpinner(slot))).toBe(loading);
      const icon = screen.getByTestId('button-icon');
      expect(icon.closest('.lobe-button__icon')).toBe(slot?.parentElement);
      expect(icon.parentElement?.getAttribute('aria-hidden')).toBe(loading ? 'true' : null);
      expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-busy')).toBe(
        loading ? 'true' : null,
      );
    }
  });

  test('keeps the same spinner through its exit until the width transition finishes', async () => {
    const handleClick = vi.fn();
    const content = (loading: boolean) => (
      <ConfigProvider motion={motion}>
        <Button icon={<span data-testid={'exit-icon'} />} loading={loading} onClick={handleClick}>
          Save
        </Button>
      </ConfigProvider>
    );
    const { rerender } = render(content(true));
    const button = screen.getByRole('button', { name: 'Save' });
    const slot = button.querySelector('.lobe-button__spinner')!;
    const spinner = getSpinner(slot);
    const width = Promise.withResolvers<void>();
    const opacity = Promise.withResolvers<void>();
    Object.defineProperty(slot, 'getAnimations', {
      value: () => [
        { finished: width.promise, transitionProperty: 'width' },
        { finished: opacity.promise, transitionProperty: 'opacity' },
      ],
    });

    rerender(content(false));

    expect(getSpinner(slot)).toBe(spinner);
    expect(button.getAttribute('aria-busy')).toBeNull();
    expect(screen.queryByTestId('exit-icon')).not.toBeNull();
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledOnce();

    await act(async () => opacity.resolve());
    expect(getSpinner(slot)).toBe(spinner);

    await act(async () => width.resolve());
    expect(getSpinner(slot)).toBeNull();
  });

  test('ignores an earlier exit when loading restarts and a new exit begins', async () => {
    const content = (loading: boolean) => (
      <ConfigProvider motion={motion}>
        <Button loading={loading}>Save</Button>
      </ConfigProvider>
    );
    const { rerender } = render(content(true));
    const slot = screen
      .getByRole('button', { name: 'Save' })
      .querySelector('.lobe-button__spinner')!;
    const spinner = getSpinner(slot);
    const firstExit = Promise.withResolvers<void>();
    const secondExit = Promise.withResolvers<void>();
    let exit = firstExit;
    Object.defineProperty(slot, 'getAnimations', {
      value: () => [{ finished: exit.promise, transitionProperty: 'width' }],
    });

    rerender(content(false));
    rerender(content(true));
    expect(getSpinner(slot)).toBe(spinner);

    exit = secondExit;
    rerender(content(false));
    await act(async () => firstExit.resolve());
    expect(getSpinner(slot)).toBe(spinner);

    await act(async () => secondExit.resolve());
    expect(getSpinner(slot)).toBeNull();
  });

  test('keeps the spinner until its visual exit finishes after the slot collapses', async () => {
    const content = (loading: boolean) => (
      <ConfigProvider motion={motion}>
        <Button loading={loading}>Save</Button>
      </ConfigProvider>
    );
    const { rerender } = render(content(true));
    const slot = screen
      .getByRole('button', { name: 'Save' })
      .querySelector('.lobe-button__spinner')!;
    const spinner = getSpinner(slot);
    const width = Promise.withResolvers<void>();
    const fade = Promise.withResolvers<void>();
    Object.defineProperty(slot, 'getAnimations', {
      value: () => [{ finished: width.promise, transitionProperty: 'width' }],
    });
    Object.defineProperty(slot.firstElementChild, 'getAnimations', {
      value: () => [{ finished: fade.promise, transitionProperty: 'opacity' }],
    });

    rerender(content(false));
    await act(async () => width.resolve());
    expect(getSpinner(slot)).toBe(spinner);

    await act(async () => fade.resolve());
    expect(getSpinner(slot)).toBeNull();
  });

  test('removes the exiting spinner when its width transition is canceled', async () => {
    const content = (loading: boolean) => (
      <ConfigProvider motion={motion}>
        <Button loading={loading}>Save</Button>
      </ConfigProvider>
    );
    const { rerender } = render(content(true));
    const slot = screen
      .getByRole('button', { name: 'Save' })
      .querySelector('.lobe-button__spinner')!;
    const spinner = getSpinner(slot);
    const width = Promise.withResolvers<void>();
    Object.defineProperty(slot, 'getAnimations', {
      value: () => [{ finished: width.promise, transitionProperty: 'width' }],
    });

    rerender(content(false));
    expect(getSpinner(slot)).toBe(spinner);

    await act(async () => width.reject(new DOMException('Canceled', 'AbortError')));
    expect(getSpinner(slot)).toBeNull();
  });

  test('exports buttonStyles as StyleX class strings', () => {
    expect(typeof buttonStyles.base).toBe('string');
    expect(buttonStyles.base).toMatch(/(^|\s)lb\w+/);
  });

  test('provides a positioning context for absolutely positioned content', () => {
    renderButton(
      <Button>
        Continue
        <span style={{ position: 'absolute' }}>Provider icon</span>
      </Button>,
    );

    const button = screen.getByRole('button', { name: /continue/i });

    expect(getComputedStyle(button).position).toBe('relative');
  });

  test('preserves native submission and submitter data when the first click starts loading', () => {
    const handleClick = vi.fn();
    const handleSubmit = vi.fn();

    const TestForm = () => {
      const [loading, setLoading] = useState(false);

      return (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            handleSubmit(submitter, new FormData(event.currentTarget, submitter).get('consent'));
          }}
        >
          <Button
            htmlType={'submit'}
            loading={loading}
            name={'consent'}
            value={'accept'}
            onClick={() => {
              handleClick();
              setLoading(true);
            }}
          >
            Accept
          </Button>
        </form>
      );
    };

    renderButton(<TestForm />);

    const button = screen.getByRole('button', { name: 'Accept' }) as HTMLButtonElement;

    fireEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith(button, 'accept');
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(button);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  test('preserves a loading anchor address while preventing its activation', () => {
    const handleClick = vi.fn();

    renderButton(
      <Button loading href={'/docs'} onClick={handleClick}>
        Open docs
      </Button>,
    );

    const link = screen.getByRole('link', { name: 'Open docs' });

    expect(link.getAttribute('href')).toBe('/docs');
    expect(link.getAttribute('aria-busy')).toBe('true');
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.querySelector('.lobe-button__spinner')?.firstElementChild).toBeInstanceOf(
      HTMLElement,
    );
    expect(fireEvent.click(link)).toBe(false);
    expect(handleClick).not.toHaveBeenCalled();
  });

  test('retains native disabled semantics for explicitly disabled buttons', () => {
    const handleSubmit = vi.fn();

    renderButton(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <Button disabled htmlType={'submit'}>
          Submit
        </Button>
      </form>,
    );

    const button = screen.getByRole('button', { name: 'Submit' }) as HTMLButtonElement;

    fireEvent.click(button);

    expect(button.disabled).toBe(true);
    expect(getSpinner(button.querySelector('.lobe-button__spinner'))).toBeNull();
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  test('drops both the fill and the border for a ghost button, red or not', () => {
    const transparent = new Set(['transparent', 'rgba(0, 0, 0, 0)']);

    for (const danger of [false, true]) {
      cleanup();
      renderButton(
        <Button danger={danger} variant={'ghost'}>
          Delete
        </Button>,
      );

      const style = getComputedStyle(screen.getByRole('button', { name: 'Delete' }));

      expect(transparent.has(style.backgroundColor)).toBe(true);
      expect(transparent.has(style.borderColor)).toBe(true);
    }
  });

  test.each(['small', 'middle', 'large'] as const)(
    'a %s text button carries no surface and no inline padding',
    (size) => {
      renderButton(
        <Button size={size} variant={'text'}>
          Attach
        </Button>,
      );

      const style = getComputedStyle(screen.getByRole('button', { name: 'Attach' }));

      expect(style.paddingInline).toBe('0px');
      expect(style.getPropertyValue('--button-padding-inline').trim()).toBe('0px');
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.color).toBe(cssVar.colorTextSecondary);
    },
  );

  test.each(['small', 'middle', 'large'] as const)(
    'a %s ghost button keeps its padding for the hover wash',
    (size) => {
      renderButton(
        <Button size={size} variant={'ghost'}>
          Edit
        </Button>,
      );

      const style = getComputedStyle(screen.getByRole('button', { name: 'Edit' }));

      expect(style.getPropertyValue('--button-padding-inline').trim()).toBe(
        `${buttonPaddingInline[size]}px`,
      );
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    },
  );

  // jsdom drops color-mix() declarations, so the fills are checked in the browser; here
  // only the variant wiring is asserted.
  test.each([
    ['primary', false, 'variantPrimary'],
    ['primary', true, 'dangerSolid'],
    ['destructive', false, 'dangerSolid'],
    ['secondary', false, 'variantFill'],
    ['secondary', true, 'dangerFill'],
    ['outline', false, 'variantDefault'],
    ['outline', true, 'dangerOutlined'],
    ['dashed', true, 'dangerOutlined'],
    ['ghost', false, 'ghostDefault'],
    ['ghost', true, 'ghostDanger'],
    ['text', false, 'variantText'],
    ['text', true, 'dangerInline'],
    ['link', false, 'variantLink'],
    ['link', true, 'dangerInline'],
  ] as const)('variant="%s" danger=%s takes %s', (variant, danger, style) => {
    renderButton(
      <Button danger={danger} variant={variant}>
        Go
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Go' });

    expect(button.className).toContain(buttonStyles[style].split(' ')[0]);
    expect(button.dataset.variant).toBe(variant);
    expect(button.dataset.danger).toBe(danger || variant === 'destructive' ? '' : undefined);
  });

  test('variant wins over the deprecated type and ghost', () => {
    renderButton(
      <Button ghost type={'fill'} variant={'outline'}>
        Go
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Go' }).dataset.variant).toBe('outline');
  });

  describe('deprecated type / ghost keep their look', () => {
    test.each([
      [{}, 'outline', 'variantDefault'],
      [{ type: 'primary' }, 'primary', 'variantPrimary'],
      [{ type: 'fill' }, 'secondary', 'variantFill'],
      [{ type: 'dashed' }, 'dashed', 'variantDashed'],
      [{ type: 'link' }, 'link', 'variantLink'],
      [{ type: 'text' }, 'ghost', 'ghostDefault'],
      [{ ghost: true }, 'ghost', 'ghostDefault'],
      [{ ghost: true, type: 'primary' }, 'ghost', 'ghostPrimary'],
      [{ ghost: true, type: 'link' }, 'link', 'variantLink'],
      [{ danger: true, type: 'primary' }, 'primary', 'dangerSolid'],
      [{ danger: true, type: 'text' }, 'ghost', 'ghostDanger'],
    ] as [ButtonProps, string, keyof typeof buttonStyles][])('%o → %s', (props, variant, style) => {
      renderButton(<Button {...props}>Go</Button>);
      const button = screen.getByRole('button', { name: 'Go' });

      expect(button.dataset.variant).toBe(variant);
      expect(button.className).toContain(buttonStyles[style].split(' ')[0]);
    });

    test('type="text" keeps the hover-wash padding, which outdent still cancels', () => {
      renderButton(
        <Button outdent={'end'} size={'small'} type={'text'}>
          Next
        </Button>,
      );

      const button = screen.getByRole('button', { name: 'Next' });
      const style = getComputedStyle(button);

      expect(style.getPropertyValue('--button-padding-inline').trim()).toBe(
        `${buttonPaddingInline.small}px`,
      );
      expect(button.className).toContain(buttonStyles.outdentEnd.split(' ')[0]);
    });

    test('outdent does nothing once the button sets a variant', () => {
      renderButton(
        <Button outdent type={'text'} variant={'text'}>
          Next
        </Button>,
      );

      expect(screen.getByRole('button', { name: 'Next' }).className).not.toContain(
        buttonStyles.outdentStart.split(' ')[0],
      );
    });
  });

  test('solid primary button shows its active fill while its popup is open', () => {
    renderButton(
      <Button data-popup-open variant={'primary'}>
        Open
      </Button>,
    );

    const style = getComputedStyle(screen.getByRole('button', { name: 'Open' }));

    expect(style.backgroundColor).toBe(cssVar.colorPrimaryActive);
  });

  test('sets a line height above 1em so overflowing ellipsis labels do not clip descenders', () => {
    renderButton(
      <Button size={'small'} variant={'ghost'}>
        <span
          data-testid={'truncated-label'}
          style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
        >
          Antigravity · Typing
        </span>
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Antigravity · Typing' });
    const label = screen.getByTestId('truncated-label');
    const buttonLineHeight = Number.parseFloat(getComputedStyle(button).lineHeight);

    expect(buttonLineHeight).toBe(1.5);
    expect(getComputedStyle(label).lineHeight).toBe('1.5');
  });
});

{
  const text: ButtonProps<'text'> = { outdent: true, type: 'text' };
  void text;
  // @ts-expect-error outdent is only on type="text"
  const primary: ButtonProps<'primary'> = { outdent: true, type: 'primary' };
  void primary;
}
