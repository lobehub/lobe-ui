import { cleanup, render } from '@testing-library/react';

import { A2uiScope } from '@/a2ui';
import MathFormula from '@/MathFormula';

afterEach(cleanup);

const value = String.raw`\sum_{i=1}^{n} x_i`;

describe('MathFormula in A2uiScope', () => {
  test('a block formula drops the display margin and the default block look', () => {
    const { container: plain } = render(<MathFormula block value={value} />);
    const plainClass = (plain.firstElementChild as HTMLElement).className;
    cleanup();
    const { container } = render(
      <A2uiScope>
        <MathFormula block value={value} />
      </A2uiScope>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.className).not.toBe(plainClass);
    expect(root.querySelector<HTMLElement>('.katex-display')!.style.margin).toBe('0px');
  });
});
