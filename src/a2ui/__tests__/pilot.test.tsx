import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';

import { a2uiFieldStyles } from '@/a2ui/internal/standardField';
import { a2uiStyles, a2uiToneSoft } from '@/a2ui/internal/styles';
import { Input, TextArea } from '@/Input';
import Steps from '@/Steps';
import type { SkinStyle } from '@/styles/skin';
import Tag from '@/Tag';

import { A2uiScope } from '../index';

const classesOf = (style: SkinStyle) =>
  (stylex.props(style).className ?? '').split(' ').filter(Boolean);

const expectStyled = (el: Element | null, style: SkinStyle) => {
  expect(el).not.toBeNull();
  for (const name of classesOf(style)) expect(el!.classList).toContain(name);
};

afterEach(cleanup);

describe('Tag in A2uiScope', () => {
  test('a status colour becomes a soft tone chip without preset inline colours', () => {
    render(
      <A2uiScope>
        <Tag color="success">Active</Tag>
      </A2uiScope>,
    );
    const tag = screen.getByText('Active').closest('.lobe-tag') as HTMLElement;
    expectStyled(tag, a2uiToneSoft.positive);
    expect(tag.style.background).toBe('');
    expect(tag.style.color).toBe('');
  });

  test('a hex colour tints the chip with that colour', () => {
    render(
      <A2uiScope>
        <Tag color="#ff0000">Hex</Tag>
      </A2uiScope>,
    );
    const tag = screen.getByText('Hex').closest('.lobe-tag') as HTMLElement;
    expect(tag.getAttribute('style') ?? '').toContain('color-mix(in oklch, #ff0000 13%');
  });

  test('outside the scope the tone chip is not applied', () => {
    render(<Tag color="success">Plain</Tag>);
    const tag = screen.getByText('Plain').closest('.lobe-tag') as HTMLElement;
    for (const name of classesOf(a2uiToneSoft.positive)) expect(tag.classList).not.toContain(name);
  });
});

describe('Input / TextArea in A2uiScope', () => {
  test('the control and its label take the standard field look', () => {
    const { container } = render(
      <A2uiScope>
        <Input label="Work email" placeholder="name@company.com" />
      </A2uiScope>,
    );
    expect((screen.getByLabelText('Work email') as HTMLInputElement).placeholder).toBe(
      'name@company.com',
    );
    expectStyled(container.querySelector('.lobe-input'), a2uiFieldStyles.control);
    expectStyled(container.querySelector('.lobe-input__label'), a2uiFieldStyles.label);
  });

  test('TextArea shows three rows unless it auto-sizes', () => {
    render(
      <A2uiScope>
        <TextArea label="Feedback" />
        <TextArea autoSize label="Notes" />
      </A2uiScope>,
    );
    expect((screen.getByLabelText('Feedback') as HTMLTextAreaElement).rows).toBe(3);
    expect(screen.getByLabelText('Notes').getAttribute('rows')).toBeNull();
  });
});

describe('Steps in A2uiScope', () => {
  test('renders the timeline card: statuses, times, descriptions, connectors', () => {
    const { container } = render(
      <A2uiScope>
        <Steps
          current={1}
          items={[
            { time: 'Oct 14', title: 'Order confirmed' },
            { description: 'Left the hub', time: 'Oct 15', title: 'In transit' },
            { title: 'Delivered' },
          ]}
        />
      </A2uiScope>,
    );
    const list = container.querySelector('ol')!;
    expectStyled(list, a2uiStyles.card);
    expect(list.dataset.orientation).toBe('vertical');
    expect([...list.querySelectorAll('li')].map((li) => li.dataset.status)).toEqual([
      'finish',
      'process',
      'wait',
    ]);
    expect(screen.getByText('Oct 15')).toBeTruthy();
    expect(screen.getByText('Left the hub')).toBeTruthy();
    expect(container.querySelectorAll('.lobe-steps__connector')).toHaveLength(2);
  });

  test('every step is finished without status or current, and an error shows a cross', () => {
    const { container } = render(
      <A2uiScope>
        <Steps items={[{ title: 'A' }, { status: 'error', title: 'B' }]} />
      </A2uiScope>,
    );
    expect([...container.querySelectorAll('li')].map((li) => li.dataset.status)).toEqual([
      'finish',
      'error',
    ]);
    expect(container.querySelectorAll('li')[1].querySelector('.lucide-x')).not.toBeNull();
    expect(container.querySelector('[aria-current]')).toBeNull();
  });

  test('horizontal steps keep the default look', () => {
    const items = [{ title: 'A' }, { title: 'B' }];
    const outside = render(<Steps current={1} items={items} orientation="horizontal" />);
    const plain = outside.container.innerHTML;
    outside.unmount();

    const { container } = render(
      <A2uiScope>
        <Steps current={1} items={items} orientation="horizontal" />
      </A2uiScope>,
    );
    expect(container.innerHTML).toBe(plain);
  });
});
