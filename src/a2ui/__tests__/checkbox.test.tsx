import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import Checkbox from '@/Checkbox/Checkbox';

afterEach(cleanup);

describe('Checkbox in A2uiScope', () => {
  test('is round by default, square on request, and toggles', () => {
    const onChange = vi.fn();
    const { container } = render(
      <A2uiScope>
        <Checkbox onChange={onChange}>Weekly summary</Checkbox>
        <Checkbox defaultChecked shape="square">
          Square
        </Checkbox>
      </A2uiScope>,
    );
    const roots = container.querySelectorAll<HTMLElement>('.lobe-checkbox');
    expect(roots[0].dataset.shape).toBe('circle');
    expect(roots[1].dataset.shape).toBe('square');
    fireEvent.click(screen.getByText('Weekly summary'));
    expect(onChange).toHaveBeenCalledWith(true, expect.anything());
  });

  test('outside the scope the box stays square', () => {
    const { container } = render(<Checkbox>Plain</Checkbox>);
    expect(container.querySelector<HTMLElement>('.lobe-checkbox')!.dataset.shape).toBe('square');
  });
});
