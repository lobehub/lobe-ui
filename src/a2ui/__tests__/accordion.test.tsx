import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Accordion from '@/Accordion';

afterEach(cleanup);

const items = [
  { children: 'A declarative protocol.', key: 'what', title: 'What is A2UI?' },
  { children: 'Yes.', key: 'stream', title: 'Does it stream?' },
];

describe('Accordion in A2uiScope', () => {
  test('renders the items on one card with the chevron at the end', () => {
    const { container } = render(
      <A2uiScope>
        <Accordion defaultValue={['what']} items={items} multiple={false} />
      </A2uiScope>,
    );
    const root = container.querySelector('.lobe-accordion') as HTMLElement;
    expect(root.dataset.indicatorPlacement).toBe('end');
    expect(getComputedStyle(root).borderStyle).toBe('solid');
    const trigger = screen.getByRole('button', { name: 'What is A2UI?' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(getComputedStyle(trigger).fontSize).toBe('13px');
    expect(trigger.querySelectorAll('svg')).toHaveLength(1);
    expect(trigger.lastElementChild!.classList.contains('lobe-accordion__indicator')).toBe(true);
    expect(screen.getByText('A declarative protocol.')).toBeTruthy();
  });

  test('an explicit indicatorPlacement still wins', () => {
    const { container } = render(
      <A2uiScope>
        <Accordion indicatorPlacement="start" items={items} />
      </A2uiScope>,
    );
    const root = container.querySelector('.lobe-accordion') as HTMLElement;
    expect(root.dataset.indicatorPlacement).toBe('start');
  });
});
