import type { ComponentProps, ReactNode, Ref } from 'react';

export type RateCharacterPart = 'empty' | 'fill';

export interface RateCharacterInfo {
  index: number;
  /** `empty` is the track glyph, `fill` the glyph clipped to the value. */
  part: RateCharacterPart;
}

export interface RateProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'defaultValue' | 'onChange'
> {
  allowHalf?: boolean;
  /** Glyph of each star, or a function that draws the empty and the filled glyph separately. */
  character?: ReactNode | ((info: RateCharacterInfo) => ReactNode);
  color?: string;
  /** Number of stars. @default 5 */
  count?: number;
  defaultValue?: number;
  disabled?: boolean;
  gap?: number;
  /** Caption above the stars. */
  label?: ReactNode;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  ref?: Ref<HTMLDivElement>;
  /** Number of reviews shown after the stars, as "1,284 reviews". */
  reviewCount?: number;
  /**
   * Show the value to one decimal after the stars
   * @default false
   */
  showValue?: boolean;
  size?: number;
  value?: number;
}
