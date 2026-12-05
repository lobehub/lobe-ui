import type { HTMLAttributes } from 'react';

export type SkeletonAnimation = 'fade' | 'sweep';

export interface SkeletonBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  animated?: boolean | SkeletonAnimation;
  height?: number | string;
  radius?: number | string;
  width?: number | string;
}

/** What a skeleton stands in for. */
export type SkeletonType = 'block' | 'text' | 'card' | 'chart';

export interface SkeletonProps extends SkeletonBaseProps {
  /**
   * Number of lines of `type="text"`; the last one is 60% wide.
   * @default 3
   */
  lines?: number;
  /**
   * `block`: one block sized by `width` / `height` / `radius`. `text`: `lines` 12px lines.
   * `card`: an avatar and three lines in a card. `chart`: seven bars in a 192px card.
   * @default 'block'
   */
  type?: SkeletonType;
}

export interface SkeletonTextProps extends Omit<SkeletonBaseProps, 'width' | 'height'> {
  fontSize?: number;
  gap?: number;
  lineHeight?: number;
  rows?: number;
  width?: number | string | (number | string)[];
}

export interface SkeletonAvatarProps extends Omit<SkeletonBaseProps, 'radius'> {
  shape?: 'circle' | 'square';
  size?: number | string;
}
