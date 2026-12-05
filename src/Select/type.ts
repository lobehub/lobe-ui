import type { SelectRootChangeEventDetails } from '@base-ui/react/select';
import type { CSSProperties, ReactNode } from 'react';

import type { IconProps } from '@/Icon';
import type { VirtualListProps } from '@/internal/virtual';

export type { SelectRootChangeEventDetails };

export type SelectSize = 'large' | 'middle' | 'small';
export type SelectVariant = 'borderless' | 'filled' | 'outlined';
export type SelectBehaviorVariant = 'default' | 'item-aligned';

/**
 * Variant for how selected items are indicated in the popup.
 * - `check`: Display a checkmark icon next to selected items (default)
 * - `bold`: Display selected items with bold text, no checkmark
 */
export type SelectIndicatorVariant = 'check' | 'bold';

export interface SelectOption<Value = string> {
  className?: string;
  disabled?: boolean;
  label: ReactNode;
  style?: CSSProperties;
  title?: string;
  value: Value;
}

export interface SelectOptionGroup<Value = string> {
  disabled?: boolean;
  label: ReactNode;
  options: SelectOption<Value>[];
}

export type SelectOptions<Value = string> = Array<SelectOption<Value> | SelectOptionGroup<Value>>;

export interface SelectClassNames {
  clear?: string;
  dropdown?: string;
  empty?: string;
  field?: string;
  group?: string;
  groupLabel?: string;
  icon?: string;
  item?: string;
  itemIndicator?: string;
  itemText?: string;
  label?: string;
  list?: string;
  option?: string;
  popup?: string;
  prefix?: string;
  root?: string;
  search?: string;
  suffix?: string;
  trigger?: string;
  value?: string;
}

export interface SelectProps<Value = string> extends Pick<
  VirtualListProps,
  'virtual' | 'listItemHeight'
> {
  allowClear?: boolean;
  autoFocus?: boolean;
  /**
   * Behavior variant for Base UI Select.
   *
   * - `default`: regular dropdown positioning (alignItemWithTrigger=false, modal=false)
   * - `item-aligned`: aligns the selected item with trigger and uses modal=true
   * @default 'default'
   */
  behaviorVariant?: SelectBehaviorVariant;
  className?: string;
  classNames?: SelectClassNames;
  defaultOpen?: boolean;
  defaultValue?: Value | Value[] | null;
  disabled?: boolean;
  /**
   * Local filtering of the options while searching: `false` keeps every option (filter on the
   * server through `onSearch`), a function decides per option. @default true
   */
  filterOption?: boolean | ((input: string, option: SelectOption<Value>) => boolean);
  id?: string;
  /**
   * Label above the trigger; it names the select, and the trigger and label sit in a `field` wrapper.
   */
  label?: ReactNode;
  labelRender?: (option: SelectOption<Value>) => ReactNode;
  /**
   * 设置弹窗滚动高度
   * @default 512
   */
  listHeight?: number;
  loading?: boolean;
  mode?: 'multiple' | 'tags';
  name?: string;
  onChange?: (
    value: Value | Value[] | null | undefined,
    option?: SelectOption<Value> | SelectOption<Value>[],
  ) => void;
  onOpenChange?: (open: boolean, eventDetails?: SelectRootChangeEventDetails) => void;
  /** Called with the search text as it is typed (`showSearch`). */
  onSearch?: (value: string) => void;
  onSelect?: (value: Value, option?: SelectOption<Value>) => void;
  open?: boolean;
  optionRender?: (option: SelectOption<Value>, info: { index: number }) => ReactNode;
  options?: SelectOptions<Value>;
  placeholder?: ReactNode;
  popupClassName?: string;
  popupMatchSelectWidth?: boolean | number;
  prefix?: ReactNode | IconProps['icon'];
  readOnly?: boolean;
  required?: boolean;
  /**
   * Variant for how selected items are indicated in the popup.
   * - `check`: Display a checkmark icon next to selected items (default)
   * - `bold`: Display selected items with bold text, no checkmark
   * @default 'check'
   */
  selectedIndicatorVariant?: SelectIndicatorVariant;
  shadow?: boolean;
  showSearch?: boolean;
  size?: SelectSize;
  style?: CSSProperties;
  suffixIcon?: IconProps['icon'] | ReactNode;
  suffixIconProps?: Omit<IconProps, 'icon'>;
  tokenSeparators?: string[];
  value?: Value | Value[] | null;
  /**
   * Trigger look; defaults to `filled` in dark mode and `outlined` in light mode.
   */
  variant?: SelectVariant;
}
