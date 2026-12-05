'use client';

import { createContext } from 'react';

import type { SkinStyle } from '@/styles/skin';

import type { RadioOptionVariant } from './type';

export interface RadioItemContextValue {
  itemStyle?: SkinStyle;
  optionVariant?: RadioOptionVariant;
}

export const RadioItemContext = createContext<RadioItemContextValue | null>(null);
