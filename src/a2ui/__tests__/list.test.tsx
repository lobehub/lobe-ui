import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Users } from 'lucide-react';

import List from '@/List';

import { A2uiScope } from '../index';

afterEach(cleanup);

describe('List in A2uiScope', () => {
  test('defaults to native bullets and plain rows', () => {
    const { container } = render(
      <A2uiScope>
        <List items={['Connect', 'Pick']} />
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('UL');
    expect(root.dataset.marker).toBe('bullet');
    expect(root.getAttribute('role')).toBeNull();
    expect(container.querySelector('button')).toBeNull();
  });

  test('numbers from start', () => {
    const { container } = render(
      <A2uiScope>
        <List items={['Connect', 'Pick', 'Deploy']} marker="number" start={3} />
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('OL');
    expect(root.getAttribute('start')).toBe('3');
    expect(container.querySelectorAll('li')).toHaveLength(3);
  });

  test('value sits on the label line; marker, icon and children render', () => {
    const { container } = render(
      <A2uiScope>
        <List
          connector="solid"
          marker="none"
          items={[
            { description: '6 left', icon: Users, key: 'seats', label: 'Seats', value: '24 of 30' },
            { children: <b>Badge</b>, disabled: true, key: 'step', label: 'Step', marker: '2' },
          ]}
        />
      </A2uiScope>,
    );
    const value = screen.getByText('24 of 30');
    expect(value.className).toContain('lobe-list__extra');
    expect(value.parentElement?.className).toContain('lobe-list__head');
    expect(screen.getByText('6 left').className).toContain('lobe-list__description');
    expect(screen.getByText('2').className).toContain('lobe-list__marker');
    expect(container.querySelector('.lobe-list__marker svg')).toBeTruthy();
    expect(screen.getByText('Badge').parentElement?.className).toContain('lobe-list__children');
    expect(screen.getByText('Step').closest('[aria-disabled]')).toBeTruthy();
  });

  test('pickable rows are buttons, hide the value and report the item', () => {
    const onClick = vi.fn();
    const { container } = render(
      <A2uiScope>
        <List items={[{ key: 'team', label: 'Team', value: 'team' }]} onClick={onClick} />
      </A2uiScope>,
    );
    expect(screen.queryByText('team')).toBeNull();
    fireEvent.click(container.querySelector('button')!);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0].key).toBe('team');
  });

  test('caller props win over the skin defaults', () => {
    const { container } = render(
      <A2uiScope>
        <List interactive items={[{ key: 'a', label: 'A', value: '1' }]} marker="none" />
      </A2uiScope>,
    );
    expect(container.querySelector('button')).toBeTruthy();
    expect((container.firstElementChild as HTMLElement).dataset.marker).toBe('none');
  });

  test('outside the scope the list stays a menu', () => {
    const { container } = render(<List items={[{ key: 'a', label: 'A', value: '1' }, 'B']} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.variant).toBe('borderless');
    expect(root.dataset.marker).toBe('none');
    expect(container.querySelectorAll('button')).toHaveLength(2);
    expect(container.querySelector('.lobe-list__head')).toBeNull();
    expect(screen.getByText('1').className).toContain('lobe-list__extra');
  });
});
