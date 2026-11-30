import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
  Ref,
} from 'react';

import type { IconProps } from '@/Icon';

/**
 * How the button looks, independent of its color.
 *
 * - `solid`: filled with the color; the strongest call to action
 * - `filled`: a neutral fill (`default`) or a tint of the color
 * - `outlined`: a container surface with a border (the default)
 * - `dashed`: `outlined` with a dashed border
 * - `borderless`: no fill or border at rest; a hover wash marks the hit area
 * - `text`: text only, with no surface or inline padding in any state, so it lines up with copy
 * - `link`: text only in the link color
 */
export type ButtonVariant =
  'solid' | 'filled' | 'outlined' | 'dashed' | 'borderless' | 'text' | 'link';
/** What the button means, independent of how it looks. */
export type ButtonColor = 'default' | 'primary' | 'danger';
/**
 * @deprecated Use `variant` and `color`: `primary` → `variant="solid" color="primary"`,
 * `fill` → `filled`, `text` → `borderless`, `default` → `outlined`; `dashed` and `link` keep
 * their names.
 */
export type ButtonType = 'default' | 'primary' | 'dashed' | 'fill' | 'link' | 'text';
export type ButtonShape = 'default' | 'circle' | 'round';
export type ButtonSize = 'small' | 'middle' | 'large';
export type ButtonIconPosition = 'start' | 'end';
export type ButtonOutdent = boolean | 'start' | 'end';

interface BaseButtonOwnProps {
  block?: boolean;
  children?: ReactNode;
  classNames?: { icon?: string };
  /**
   * What the button means. `primary` and `danger` tint the variant: a solid fill, a tinted
   * fill, a colored border or colored text.
   * @default 'default'
   */
  color?: ButtonColor;
  /**
   * @deprecated Use `color="danger"`.
   */
  danger?: boolean;
  disabled?: boolean;
  /**
   * @deprecated Use `variant="borderless"`. On `type="primary"` keep the color with
   * `color="primary"`.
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
  /**
   * How the button looks. When it is omitted, the deprecated `type` / `ghost` props decide,
   * and without them the button is `outlined`.
   * @default 'outlined'
   */
  variant?: ButtonVariant;
}

type TextOutdentProps<T extends ButtonType> = [T] extends ['text']
  ? {
      /**
       * Cancels this size's `padding-inline` with a negative margin so a `type="text"`
       * button lines up with adjacent copy. `true` / `'start'` outdent the start
       * edge; `'end'` outdents the end edge.
       * @deprecated Use `variant="text"`, which has no inline padding to cancel.
       */
      outdent?: ButtonOutdent;
      /**
       * @deprecated Use `variant` and `color`.
       */
      type?: T;
    }
  : {
      outdent?: never;
      /**
       * @deprecated Use `variant` and `color`: `primary` → `variant="solid" color="primary"`,
       * `fill` → `filled`, `text` → `borderless`, `default` → `outlined`; `dashed` and `link`
       * keep their names.
       */
      type?: T;
    };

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
