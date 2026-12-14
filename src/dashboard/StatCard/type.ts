import type { ReactNode } from 'react';

import type { IconProps } from '@/Icon';

import type { MetricDirection } from '../MetricStrip/type';
import type { SurfaceRenderLink } from '../Surface/type';

export type StatDirection = MetricDirection;

/** @deprecated StatCard renders as a MetricStrip item and no longer draws a wash. */
export type StatWash = 'gray';

export interface StatCardProps {
  /** Control rendered on the label row, such as a menu. */
  action?: ReactNode;
  /** Full-width chart (sparkline, area) under the delta and hint. */
  chart?: ReactNode;
  className?: string;
  /** Change amount, colored by `direction`. */
  delta?: ReactNode;
  /**
   * Prefix the delta with an arrow for its direction (up right, down right, or a dash for flat).
   * @default false
   */
  deltaIcon?: boolean;
  /** Colors the delta. Unset, the delta is `flat` unless `inferDirection` reads it from the sign. */
  direction?: StatDirection;
  /** Line after the delta. */
  hint?: ReactNode;
  /** Makes the card a link (through `renderLink` / `SurfaceLinkProvider`). */
  href?: string;
  /**
   * Read a missing `direction` from the delta's sign: a leading `-` is down, any other delta up.
   * @default false
   */
  inferDirection?: boolean;
  label: ReactNode;
  /** Value placeholder while loading; the label stays. */
  loading?: boolean;
  /** Corner glyph. Hidden from assistive tech so it does not repeat the label. */
  mark?: IconProps['icon'];
  onClick?: () => void;
  /** @deprecated Ignored. StatCard always uses the MetricStrip item scale. */
  prominent?: boolean;
  renderLink?: SurfaceRenderLink;
  value: ReactNode;
  /**
   * Renders the figure in place of the plain `value`, e.g. to format numbers or fit a long figure to
   * the card. The result sits inside the `value` element.
   */
  valueRender?: (value: ReactNode) => ReactNode;
  /**
   * Colors the figure when the number itself is the thing to read: `danger` and `warning` for a
   * figure that needs attention, `success` for one that is where it should be.
   */
  valueTone?: 'danger' | 'success' | 'warning';
  /** @deprecated Ignored. StatCard renders as a MetricStrip item without a wash. */
  wash?: StatWash;
}
