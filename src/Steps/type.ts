import type { ComponentProps, CSSProperties, Key, ReactNode, Ref } from 'react';

export type StepStatus = 'wait' | 'process' | 'finish' | 'error';

export interface StepItem {
  description?: ReactNode;
  icon?: ReactNode;
  key?: Key;
  status?: StepStatus;
  /** Time or date shown at the end of the title row. */
  time?: ReactNode;
  title?: ReactNode;
}

export interface StepIndicatorInfo {
  index: number;
  item: StepItem;
  /** `undefined` when neither `current` nor the item's `status` sets one. */
  status?: StepStatus;
}

export interface StepsClassNames {
  description?: string;
  indicator?: string;
  item?: string;
  time?: string;
  title?: string;
}

export interface StepsStyles {
  description?: CSSProperties;
  indicator?: CSSProperties;
  item?: CSSProperties;
  time?: CSSProperties;
  title?: CSSProperties;
}

export interface StepsProps extends Omit<ComponentProps<'ol'>, 'children'> {
  classNames?: StepsClassNames;
  current?: number;
  /**
   * Content of a step's indicator; return `undefined` to keep the default (a check when finished,
   * else the step number). An item's own `icon` wins. Not used by `variant="dot"`.
   */
  indicatorRender?: (info: StepIndicatorInfo) => ReactNode;
  items: StepItem[];
  orientation?: 'horizontal' | 'vertical';
  ref?: Ref<HTMLOListElement>;
  styles?: StepsStyles;
  /** @default 'default' */
  variant?: 'default' | 'dot';
}
