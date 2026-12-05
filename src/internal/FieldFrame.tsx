'use client';

import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { SkinStyle } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';

const styles = stylex.create({
  field: {
    gap: 6,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
  label: {
    margin: 0,
    padding: 0,
    color: cssVar.colorTextSecondary,
    display: 'block',
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.5,
  },
});

export interface FieldFrameProps {
  children: ReactNode;
  className?: string;
  htmlFor?: string;
  label: ReactNode;
  labelClassName?: string;
  labelId?: string;
  labelSkin?: SkinStyle;
  skin?: SkinStyle;
}

const FieldFrame = ({
  children,
  className,
  htmlFor,
  label,
  labelClassName,
  labelId,
  labelSkin,
  skin,
}: FieldFrameProps) => (
  <div {...styleProps([styles.field, skin], className)}>
    <label
      htmlFor={htmlFor}
      id={labelId}
      {...styleProps([styles.label, labelSkin], labelClassName)}
    >
      {label}
    </label>
    {children}
  </div>
);

export default FieldFrame;
