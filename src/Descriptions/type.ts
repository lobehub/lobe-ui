import type { ComponentProps, CSSProperties, Key, ReactNode, Ref } from 'react';

export interface DescriptionsItem {
  children?: ReactNode;
  /** Muted line under the value, e.g. a time zone or "Incl. tax". */
  hint?: ReactNode;
  key?: Key;
  label?: ReactNode;
  span?: number;
}

export interface DescriptionsProps extends Omit<ComponentProps<'div'>, 'title'> {
  bordered?: boolean;
  classNames?: { content?: string; label?: string };
  colon?: boolean;
  column?: number;
  extra?: ReactNode;
  items: DescriptionsItem[];
  ref?: Ref<HTMLDivElement>;
  styles?: { content?: CSSProperties; label?: CSSProperties };
  title?: ReactNode;
  /** Draws an item's value; by default its `children`. */
  valueRender?: (item: DescriptionsItem, index: number) => ReactNode;
}
