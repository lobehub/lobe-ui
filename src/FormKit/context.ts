'use client';

import { createContext, use } from 'react';

import type { SkinStyle } from '@/styles/skin';

import type { FormLayout } from '../Form/type';
import type { FormInstance, FormKitVariant, FormValues } from './type';

export type FormSkinSlot =
  'root' | 'field' | 'label' | 'required' | 'extra' | 'footer' | 'reset' | 'submit';

export interface FormKitContextValue {
  form: FormInstance<any>;
  layout: FormLayout;
  skin?: Partial<Record<FormSkinSlot, SkinStyle>>;
  variant: FormKitVariant;
}

export const FormKitContext = createContext<FormKitContextValue | null>(null);

export const useFormKitContext = () => {
  const value = use(FormKitContext);
  if (!value) throw new Error('[@lobehub/ui/form] Form.Field must be rendered inside <Form>');
  return value;
};

export const useFormInstance = <T extends FormValues = FormValues>() =>
  useFormKitContext().form as FormInstance<T>;
