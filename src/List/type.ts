import type { ComponentProps, CSSProperties, Key, MouseEvent, ReactNode, Ref } from 'react';

import type { IconProps } from '@/Icon';

export interface ListClickInfo {
  domEvent: MouseEvent<HTMLElement>;
  item: ListItemType;
  key: Key;
}

export interface ListItemType {
  actions?: ReactNode;
  avatar?: ReactNode;
  /** Extra content under the label and description, such as a badge or a link. */
  children?: ReactNode;
  className?: string;
  danger?: boolean;
  description?: ReactNode;
  disabled?: boolean;
  extra?: ReactNode;
  href?: string;
  icon?: IconProps['icon'];
  key: Key;
  label: ReactNode;
  /**
   * Text shown in the row's leading column when it has no `avatar` or `icon` (for example a
   * step number). It replaces the list's bullet or number on this row.
   */
  marker?: ReactNode;
  /** Width of this row's leading column in pixels; overrides the list's `maxMarkerSize`. */
  markerSize?: number;
  onClick?: (info: ListClickInfo) => void;
  showAction?: boolean;
  style?: CSSProperties;
  type?: undefined;
  /**
   * A fact shown on the right of the label, for a key and value row (`Price` … `$1,599`). It is
   * shown as `extra` when `extra` is not set (see the list's `extraRender`).
   */
  value?: ReactNode;
}

export interface ListDividerType {
  key?: Key;
  type: 'divider';
}

export type ListItem = ListItemType | ListDividerType;

export interface ListExtraRenderInfo {
  /** Whether the row renders as a button or link. */
  interactive: boolean;
  item: ListItemType;
}

/**
 * `row` is the outer li (excluding dividers); `item` is its button, link or plain content;
 * `marker` is the leading column; `children` wraps an item's `children`.
 */
export type ListSemanticName =
  'actions' | 'children' | 'description' | 'extra' | 'item' | 'label' | 'marker' | 'row';

export type ListMarker = 'bullet' | 'number' | 'rich' | 'none';

export interface ListProps extends Omit<ComponentProps<'ul'>, 'onClick'> {
  activeKey?: Key | null;
  classNames?: Partial<Record<ListSemanticName, string>>;
  compact?: boolean;
  /**
   * `solid` draws a line down the start edge of the rows, for steps or a history.
   * @default 'none'
   */
  connector?: 'none' | 'solid';
  defaultActiveKey?: Key;
  /**
   * `horizontal` lays the rows out in a row that scrolls sideways (without bullets or numbers).
   * @default 'vertical'
   */
  direction?: 'vertical' | 'horizontal';
  /**
   * Where a row's `extra` sits: `end` at the end of the row, centered on the label and
   * description; `label` on the label's line, so the description runs under both.
   * @default 'end'
   */
  extraPlacement?: 'end' | 'label';
  /**
   * What a row shows as its `extra`. Returning `null` shows nothing.
   * @default ({ item }) => item.extra ?? item.value
   */
  extraRender?: (info: ListExtraRenderInfo) => ReactNode;
  /**
   * Share one hover layer across the rows, so the highlight glides from row to row
   * instead of switching on and off on each one.
   * @default false
   */
  glide?: boolean;
  /**
   * `true` renders every row as a button (or a link with `href`), like a menu. `'auto'` does so
   * only for rows with `href` or an `onClick` (on the list or the item), or when the list is
   * `selectable`; the other rows, and disabled ones, are plain content. `false` never does.
   * @default true
   */
  interactive?: boolean | 'auto';
  /** Rows. A string is a row with only a label (its index is the key). */
  items: (ListItem | string)[];
  /**
   * `bullet` and `number` draw native list markers (an `ol` for numbers); `rich` and `none`
   * draw none, so rows show their own `avatar`, `icon` or `marker`.
   * @default 'none'
   */
  marker?: ListMarker;
  /** Width of the rows' leading column in pixels, for icons and `marker` texts. */
  maxMarkerSize?: number;
  onActiveChange?: (key: Key) => void;
  /** Called when a row is clicked. With `interactive="auto"` it makes the rows buttons. */
  onClick?: (info: ListClickInfo) => void;
  ref?: Ref<HTMLUListElement>;
  selectable?: boolean;
  /** With `marker="number"`: the first number. @default 1 */
  start?: number;
  styles?: Partial<Record<ListSemanticName, CSSProperties>>;
  /**
   * The list's frame: none, a filled panel or an outlined panel.
   * @default 'borderless'
   */
  variant?: 'borderless' | 'filled' | 'outlined';
}
