import type { CSSProperties, HTMLAttributes, Ref } from 'react';

export interface MathFormulaProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** A centred formula on its own line (KaTeX display mode) instead of inline text. @default false */
  block?: boolean;
  /**
   * Keep KaTeX's 1em margin above and below a `block` formula; `false` sets it flush with the
   * content around it.
   * @default true
   */
  displayMargin?: boolean;
  ref?: Ref<HTMLElement>;
  style?: CSSProperties;
  /** TeX source, e.g. `\\frac{1}{n} \\sum_{i=1}^{n} x_i`. */
  value: string;
}
