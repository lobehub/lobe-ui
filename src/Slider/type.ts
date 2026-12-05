import type { Slider as BaseSlider } from '@base-ui/react/slider';
import type { ComponentProps, CSSProperties, ReactNode } from 'react';

import type { FlexboxProps } from '@/Flex';
import type { InputNumberProps, InputVariant } from '@/Input';

type BaseSliderProps = Omit<
  ComponentProps<typeof BaseSlider.Root>,
  | 'className'
  | 'style'
  | 'render'
  | 'children'
  | 'onValueChange'
  | 'value'
  | 'defaultValue'
  | 'onChange'
>;

export interface SliderProps extends BaseSliderProps {
  className?: string;
  classNames?: {
    control?: string;
    indicator?: string;
    thumb?: string;
    track?: string;
  };
  defaultValue?: number;
  /** Label above the track, with the current value on the right. */
  label?: ReactNode;
  onChange?: (value: number) => void;
  onChangeComplete?: (value: number) => void;
  style?: CSSProperties;
  styles?: {
    control?: CSSProperties;
    indicator?: CSSProperties;
    thumb?: CSSProperties;
    track?: CSSProperties;
  };
  /** Unit after the current value, e.g. `%`; shows the value row even without a `label`. */
  unit?: ReactNode;
  value?: number;
}

export interface SliderWithInputProps extends Omit<
  SliderProps,
  'classNames' | 'label' | 'styles' | 'unit'
> {
  changeOnWheel?: boolean;
  classNames?: SliderProps['classNames'] & {
    input?: string;
    slider?: string;
  };
  controls?: boolean;
  gap?: FlexboxProps['gap'];
  shadow?: boolean;
  size?: InputNumberProps['size'];
  styles?: SliderProps['styles'] & {
    input?: CSSProperties;
    slider?: CSSProperties;
  };
  unlimitedInput?: boolean;
  variant?: InputVariant;
}
