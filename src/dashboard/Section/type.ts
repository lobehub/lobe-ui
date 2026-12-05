import type { ReactNode } from 'react';

import type { FlexboxProps } from '@/Flex';

import type { SurfaceRenderLink } from '../Surface/type';

export interface SectionProps extends Omit<FlexboxProps, 'title'> {
  desc?: ReactNode;
  extra?: ReactNode;
  /**
   * Context after the title on the same baseline: a muted, sentence-case label such as "Overview",
   * never a tracked uppercase kicker above it. Not shown with `variant="card"`.
   */
  eyebrow?: ReactNode;
  fontSize?: number;
  icon?: ReactNode;
  /** Text of the "more" link. */
  more?: ReactNode;
  /** Target of the "more" link. An `http` URL opens in a new tab. */
  moreLink?: string;
  /** Card body padding (`variant="card"`). Turn off when the children already sit on the card edge. */
  padded?: boolean;
  renderLink?: SurfaceRenderLink;
  title?: ReactNode;
  /**
   * `default` is a titled page section; `card` wraps it in a Surface.
   * @default 'default'
   */
  variant?: 'default' | 'card';
}
