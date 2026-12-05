import type { ComponentProps, CSSProperties, ReactNode, Ref } from 'react';

export type ProgressType = 'line' | 'circle';

export type ProgressVariant = 'line' | 'segments' | 'inset';

export type ProgressStatus = 'normal' | 'active' | 'success' | 'exception';

export type ProgressSize = 'small' | 'middle' | 'large' | number;

export interface ProgressProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * Muted line under the bar (`line` variant) or under the label beside the ring (`type="circle"`).
   * Ignored by the `segments` and `inset` variants.
   */
  caption?: ReactNode;
  className?: string;
  /** Renders the info text from the clamped percent. */
  format?: (percent: number) => ReactNode;
  /** Text above the bar (`line` variant) or beside the ring (`type="circle"`). */
  label?: ReactNode;
  /** Progress from 0 to 100; values outside are clamped. */
  percent: number;
  ref?: Ref<HTMLDivElement>;
  /**
   * Number of cells of the `segments` variant.
   * @default 20
   */
  segments?: number;
  /**
   * Show the percent (or the `format` result).
   * @default true
   */
  showInfo?: boolean;
  /**
   * Replace the info text with a check on `success` and a cross on `exception`.
   * @default true
   */
  showStatusIcon?: boolean;
  /**
   * Preset size, or a number: the track height of a line, the diameter of a circle.
   * @default 'middle'
   */
  size?: ProgressSize;
  /**
   * Status colour; `active` adds a shimmer to the `line` and `inset` bars.
   * @default 'normal'
   */
  status?: ProgressStatus;
  /** Bar colour, overriding the status colour. */
  strokeColor?: string;
  /**
   * Ring thickness in px for `type="circle"`. When set, the ring reaches the edge of the `size`
   * box; the default thickness of each size keeps a margin of half the ring.
   */
  strokeWidth?: number;
  style?: CSSProperties;
  /**
   * A bar (`line`) or a ring (`circle`).
   * @default 'line'
   */
  type?: ProgressType;
  /**
   * Shape of a `type="line"` progress.
   * @default 'line'
   */
  variant?: ProgressVariant;
}
