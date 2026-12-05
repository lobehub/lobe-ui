import { cleanup, render, screen } from '@testing-library/react';

import Descriptions from '../Descriptions';

const items = [
  { children: '3,482', key: 'words', label: 'Words' },
  { children: 'jina', key: 'crawler', label: 'Crawler' },
];

describe('Descriptions', () => {
  afterEach(cleanup);

  test('renders label and content pairs in a dl', () => {
    const { container } = render(<Descriptions items={items} />);

    expect(container.querySelectorAll('dl > .lobe-descriptions__item > dt')).toHaveLength(2);
    expect(container.querySelectorAll('dl > .lobe-descriptions__item > dd')).toHaveLength(2);
    expect(screen.getByText('jina')).toBeTruthy();
  });

  test('appends a colon to labels by default', () => {
    const { container } = render(<Descriptions items={items} />);

    expect(container.querySelector('dt')!.textContent).toBe('Words:');
  });

  test('colon={false} drops the colon', () => {
    const { container } = render(<Descriptions colon={false} items={items} />);

    expect(container.querySelector('dt')!.textContent).toBe('Words');
  });

  test('column sets the grid tracks', () => {
    const { container } = render(<Descriptions column={2} items={items} />);

    expect(container.querySelector('dl')!.getAttribute('style')).toContain(
      'repeat(2, auto minmax(0, 1fr))',
    );
  });

  test('span stretches the content cell and is clamped to column', () => {
    const { container } = render(
      <Descriptions column={2} items={[{ children: 'wide', label: 'Wide', span: 5 }]} />,
    );

    expect(container.querySelector('dd')!.getAttribute('style')).toContain('span 3');
  });

  test('a span item that does not fit the current row starts a new row with its label', () => {
    const { container } = render(
      <Descriptions
        column={2}
        items={[
          { children: 'a', label: 'A' },
          { children: 'b', label: 'B', span: 2 },
        ]}
      />,
    );
    const [, labelB] = container.querySelectorAll('dt');
    const [, contentB] = container.querySelectorAll('dd');

    expect(labelB.getAttribute('style')).toMatch(/gridColumn: 1;/);
    expect(contentB.getAttribute('style')).toContain('2 / span 3');
  });

  test('renders title and extra in a header', () => {
    render(
      <Descriptions extra={<button type="button">Download</button>} items={items} title="Basic" />,
    );

    expect(screen.getByText('Basic')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Download' })).toBeTruthy();
  });

  test('bordered changes the list class', () => {
    const { container, rerender } = render(<Descriptions items={items} />);
    const plain = container.querySelector('dl')!.className;

    rerender(<Descriptions bordered items={items} />);

    expect(container.querySelector('dl')!.className).not.toBe(plain);
  });

  test('styles.label applies to every label', () => {
    const { container } = render(<Descriptions items={items} styles={{ label: { width: 120 } }} />);

    expect(container.querySelector('dt')!.getAttribute('style')).toContain('width: 120px');
  });

  test('sets the displayName', () => {
    expect(Descriptions.displayName).toBe('Descriptions');
  });

  test('an item hint renders under its value', () => {
    const { container } = render(
      <Descriptions items={[{ children: '$236.40', hint: 'Incl. tax', label: 'Total' }]} />,
    );

    const hint = container.querySelector('dd > .lobe-descriptions__hint');
    expect(hint?.textContent).toBe('Incl. tax');
  });

  test('valueRender draws each value', () => {
    render(
      <Descriptions
        items={[{ children: 1284, label: 'Items' }]}
        valueRender={(item, index) => `${index}:${item.children}`}
      />,
    );

    expect(screen.getByText('0:1284')).toBeTruthy();
  });

  test('items group their label and value and keep the grid flat', () => {
    const { container } = render(<Descriptions items={items} />);

    const item = container.querySelector<HTMLElement>('.lobe-descriptions__item')!;
    expect(getComputedStyle(item).display).toBe('contents');
    expect(item.children).toHaveLength(2);
  });
});
