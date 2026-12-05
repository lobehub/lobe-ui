import type { ComponentProps, CSSProperties, MouseEventHandler, ReactNode, Ref } from 'react';

import type { IconProps } from '@/Icon';
import type { TextProps } from '@/Text';
import type { DistributiveOmit } from '@/types';

/** An action Empty draws as a button (see `actionRender`). */
export interface EmptyActionConfig {
  disabled?: boolean;
  /** Button text. */
  label: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export interface EmptyProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** Action under the text. Pass `{ label, onClick }` to get a primary button (see `actionRender`). */
  action?: ReactNode | EmptyActionConfig;
  actionProps?: Omit<ComponentProps<'div'>, 'children'>;
  /** Draws an `{ label, onClick }` action. By default it is a primary `Button`. */
  actionRender?: (action: EmptyActionConfig) => ReactNode;
  align?: CSSProperties['alignItems'];
  description?: ReactNode;
  descriptionProps?: DistributiveOmit<TextProps, 'children'>;
  emoji?: string;
  icon?: IconProps['icon'];
  iconColor?: IconProps['color'];
  /** Icon size in px. By default 36 for `type="page"`, 20 for `variant="dashed"` and 32 otherwise. */
  iconSize?: number;
  image?: ReactNode;
  imageProps?: Omit<ComponentProps<'div'>, 'children'>;
  imageSize?: number;
  ref?: Ref<HTMLDivElement>;
  title?: ReactNode;
  titleProps?: DistributiveOmit<TextProps, 'children'>;
  type?: 'default' | 'page';
  /**
   * `dashed` draws a dashed frame.
   * @default 'default'
   */
  variant?: 'default' | 'dashed';
}
