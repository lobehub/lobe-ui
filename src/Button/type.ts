import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  CSSProperties,
  ReactNode,
  Ref,
} from 'react';

import type { IconProps } from '@/Icon';

/**
 * How the button looks. The names follow shadcn/ui; `outline` is the default here.
 *
 * - `primary`: filled with the primary color, the one main action
 * - `secondary`: a neutral fill
 * - `outline`: a container surface with a border (the default)
 * - `dashed`: `outline` with a dashed border
 * - `ghost`: no fill or border at rest; a hover wash marks the hit area
 * - `text`: text only, with no surface or inline padding in any state, so it lines up with copy
 * - `link`: text in the link color
 * - `destructive`: filled with the error color, for an irreversible action
 */
export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'dashed' | 'ghost' | 'text' | 'link' | 'destructive';
/**
 * @deprecated Use `variant`: `primary`, `dashed` and `link` keep their names, `default` →
 * `outline`, `fill` → `secondary`, `text` → `ghost`.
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
   * Turns any variant red: an error-colored border, fill, wash or text. A filled red button
   * is `variant="destructive"`.
   */
  danger?: boolean;
  disabled?: boolean;
  /**
   * @deprecated Use `variant="ghost"`.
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
   * and without them the button is `outline`.
   * @default 'outline'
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
       * @deprecated Use `variant`.
       */
      type?: T;
    }
  : {
      outdent?: never;
      /**
       * @deprecated Use `variant`: `primary`, `dashed` and `link` keep their names, `default` →
       * `outline`, `fill` → `secondary`, `text` → `ghost`.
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
