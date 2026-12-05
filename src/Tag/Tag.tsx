'use client';

import './style.css';

import clsx from 'clsx';
import { X } from 'lucide-react';
import { memo, useMemo, useState } from 'react';

import { useSkin } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';
import { stylish } from '@/styles/stylex/stylish';
import { toDataAttributes } from '@/utils/bem';
import { safeReadableColor } from '@/utils/safeReadableColor';

import { tagClasses } from './stable';
import { colorStyles, styles } from './style';
import type { TagProps } from './type';
import { colorsPreset, colorsPresetSystem, presetColors, presetSystemColors } from './utils';

const variantStyles = {
  borderless: stylish.variantBorderlessWithoutHover,
  filled: stylish.variantFilledWithoutHover,
  outlined: stylish.variantOutlinedWithoutHover,
  solid: stylish.variantFilledWithoutHover,
};

const roundSizeStyles = {
  large: styles.roundLarge,
  middle: styles.roundMiddle,
  small: styles.roundSmall,
};

const Tag = memo<TagProps>((rawProps) => {
  const [props, skin] = useSkin('tag', rawProps);
  const {
    children,
    className,
    classNames,
    closable,
    closeIcon,
    color,
    icon,
    onClick,
    onClose,
    ref,
    shape = 'normal',
    size = 'middle',
    style,
    styles: customStyles,
    variant = 'filled',
    ...rest
  } = props;
  const [visible, setVisible] = useState(true);

  const colors = useMemo(() => {
    let textColor: string | undefined;
    let backgroundColor: string | undefined;
    let borderColor: string | undefined;
    const isBorderless = variant === 'borderless';
    const isFilled = variant === 'filled';
    const isSolid = variant === 'solid';
    const isPresetColor = color && presetColors.includes(color);
    const isPresetSystemColors = color && presetSystemColors.has(color);
    const isHexColor = color && color.startsWith('#');

    if (isPresetColor) {
      const solidBgColor = colorsPreset(color);
      textColor = isSolid ? safeReadableColor(solidBgColor) : colorsPreset(color, 'active');
      backgroundColor = isSolid
        ? solidBgColor
        : isBorderless
          ? 'transparent'
          : colorsPreset(color, 'fillTertiary');
      borderColor = isSolid
        ? solidBgColor
        : colorsPreset(color, isFilled ? 'fillQuaternary' : 'fillTertiary');
    }
    if (isPresetSystemColors) {
      const solidBgColor = colorsPresetSystem(color);
      textColor = isSolid ? safeReadableColor(solidBgColor) : colorsPresetSystem(color);
      backgroundColor = isSolid
        ? solidBgColor
        : isBorderless
          ? 'transparent'
          : colorsPresetSystem(color, 'fillTertiary');
      borderColor = isSolid
        ? solidBgColor
        : colorsPresetSystem(color, isFilled ? 'fillQuaternary' : 'fillTertiary');
    }
    if (isHexColor) {
      textColor = isSolid ? safeReadableColor(color) : isBorderless ? color : cssVar.colorBgLayout;
      backgroundColor = isSolid ? color : isBorderless ? 'transparent' : color;
      borderColor = isSolid ? color : borderColor;
    }

    return { backgroundColor, borderColor, textColor };
  }, [color, variant]);

  if (!visible) return null;

  return (
    <span
      ref={ref}
      {...styleProps(
        [
          styles.root,
          variantStyles[variant],
          styles[size],
          shape === 'round' && [styles.round, roundSizeStyles[size]],
          !colors.textColor && styles.defaultColor,
          colors.backgroundColor !== undefined && colorStyles.fill(colors.backgroundColor),
          colors.borderColor !== undefined && colorStyles.stroke(colors.borderColor),
          colors.textColor !== undefined && colorStyles.text(colors.textColor),
          !!onClick && styles.clickable,
          skin.root,
        ],
        clsx(tagClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
      onClick={onClick}
      {...toDataAttributes({ color, shape, size, variant })}
      {...rest}
    >
      {icon}
      {children != null && (
        <span
          {...styleProps(
            [styles.text, skin.text],
            clsx(tagClasses('text'), classNames?.text),
            customStyles?.text,
          )}
        >
          {children}
        </span>
      )}
      {closable && (
        <button
          aria-label="Close"
          {...styleProps(
            [styles.close, skin.close],
            clsx(tagClasses('close'), classNames?.closeIcon),
            customStyles?.closeIcon,
          )}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose?.(e);
            setVisible(false);
          }}
        >
          {closeIcon ?? <X size={10} />}
        </button>
      )}
    </span>
  );
});

Tag.displayName = 'Tag';

export default Tag;
