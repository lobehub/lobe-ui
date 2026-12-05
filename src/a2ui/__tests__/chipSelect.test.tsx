import { cleanup, render, screen } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import ChipSelect from '@/ChipSelect';

afterEach(cleanup);

describe('ChipSelect in A2uiScope', () => {
  test('draws pill chips with an accent wash when picked', () => {
    render(
      <A2uiScope>
        <ChipSelect defaultValue={['deploys']} label="Topics" options={['deploys', 'billing']} />
      </A2uiScope>,
    );
    const picked = screen.getByRole('button', { name: 'deploys' });
    const idle = screen.getByRole('button', { name: 'billing' });
    expect(getComputedStyle(picked).borderRadius).toBe('9999px');
    expect(getComputedStyle(picked).fontSize).toBe('12.5px');
    expect(picked.hasAttribute('data-checked')).toBe(true);
    expect(idle.hasAttribute('data-checked')).toBe(false);
    expect(getComputedStyle(screen.getByText('Topics')).fontSize).toBe('12.5px');
  });
});
