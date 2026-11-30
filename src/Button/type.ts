import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
  Ref,
} from 'react';

import type { IconProps } from '@/Icon';

export type ButtonType = 'default' | 'primary' | 'dashed' | 'fill' | 'link' | 'text';
export type ButtonShape = 'default' | 'circle' | 'round';
export type ButtonSize = 'small' | 'middle' | 'large';
export type ButtonIconPosition = 'start' | 'end';
export type ButtonOutdent = boolean | 'start' | 'end';

interface BaseButtonOwnProps {
  block?: boolean;
  children?: ReactNode;
  classNames?: { icon?: string };
  danger?: boolean;
  disabled?: boolean;
  /**
   * Strips the fill and the border, leaving only the type's semantic color and a hover
   * wash. Unlike antd's `ghost`, this is not an on-dark-background variant. Use it for a
   * borderless toolbar or menu button whose hover wash marks the hit area. It is a no-op
   * on `text` and `link`, which carry no surface in any state.
   */
  ghost?: boolean;
  href?: string;
  htmlType?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  icon?: IconProps['icon'] | ReactNode;
  iconPosition?: ButtonIconPosition;
  loading?: boolean;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
  shape?: ButtonShape;
  size?: ButtonSize;
  styles?: { icon?: CSSProperties };
  target?: string;
}

type TextOutdentProps<T extends ButtonType> = [T] extends ['text']
  ? {
      /**
       * Cancels this size's `padding-inline` with a negative margin so a `text`
       * button lines up with adjacent copy. `true` / `'start'` outdent the start
       * edge; `'end'` outdents the end edge.
       * @deprecated `text` buttons no longer carry inline padding, so this is a no-op.
       * Remove it at call sites.
       */
      outdent?: ButtonOutdent;
      type?: T;
    }
  : { outdent?: never; type?: T };

type NativeButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  keyof BaseButtonOwnProps | 'type' | 'outdent'
>;

type NativeAnchorProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  keyof BaseButtonOwnProps | 'type' | 'outdent'
>;

export type ButtonProps<T extends ButtonType = ButtonType> = BaseButtonOwnProps &
  NativeButtonProps &
  Partial<NativeAnchorProps> &
  TextOutdentProps<T>;
