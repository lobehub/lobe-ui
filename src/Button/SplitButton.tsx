'use client';

import clsx from 'clsx';
import { ChevronDownIcon } from 'lucide-react';
import { createContext, type CSSProperties, type ReactNode, use, useMemo } from 'react';

import { DropdownMenu, type DropdownMenuProps } from '@/DropdownMenu';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { type ButtonAppearance, resolveButtonAppearance } from './appearance';
import { ButtonImpl } from './Button';
import { splitButtonClasses } from './stable';
import { splitStyles } from './style';
import type { ButtonProps } from './type';

interface SharedVisualProps {
  color?: ButtonProps['color'];
  /** @deprecated Use `color="danger"`. */
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonProps['size'];
  /** @deprecated Use `variant` and `color`. */
  type?: ButtonProps['type'];
  variant?: ButtonProps['variant'];
}

interface SplitButtonProps extends SharedVisualProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const SplitButtonContext = createContext<SharedVisualProps>({});

const solidHoverFill = {
  danger: splitStyles.solidDanger,
  default: splitStyles.solidDefault,
  primary: splitStyles.solidPrimary,
};

const SplitButton = ({
  children,
  className,
  style,
  color,
  danger,
  disabled,
  loading,
  size,
  type,
  variant,
}: SplitButtonProps) => {
  const shared = useMemo<SharedVisualProps>(
    () => ({ color, danger, disabled, loading, size, type, variant }),
    [color, danger, disabled, loading, size, type, variant],
  );
  const appearance = resolveButtonAppearance(shared);
  return (
    <SplitButtonContext value={shared}>
      <div
        {...toDataAttributes({
          color: appearance.color,
          danger,
          loading,
          size,
          type,
          variant: appearance.variant,
        })}
        {...styleProps(
          [
            splitStyles.root,
            appearance.variant === 'solid' && solidHoverFill[appearance.color],
            (disabled || loading) && splitStyles.interactionDisabled,
          ],
          clsx(splitButtonClasses(), className),
          style,
        )}
      >
        {children}
      </div>
    </SplitButtonContext>
  );
};

const solidItemFill = {
  danger: splitStyles.itemFillDanger,
  default: splitStyles.itemFillDefault,
  primary: splitStyles.itemFillPrimary,
};

// Inside a solid group a solid item takes the group's hover fill, and a borderless one
// stays clear of it.
const itemFill = ({ color, variant }: ButtonAppearance) => {
  if (variant === 'borderless') return splitStyles.itemFillGhost;
  if (variant === 'solid') return solidItemFill[color];
};

const itemStyle = (
  shared: SharedVisualProps,
  item: Pick<ButtonProps, 'color' | 'danger' | 'ghost' | 'type' | 'variant'>,
) => {
  const solid = resolveButtonAppearance(shared).variant === 'solid';
  return [
    splitStyles.item,
    (shared.disabled || shared.loading) && splitStyles.itemInteractionDisabled,
    solid && splitStyles.itemSolid,
    solid && itemFill(resolveButtonAppearance({ ...shared, ...item })),
  ];
};

const SplitButtonMain = (props: ButtonProps) => {
  const shared = use(SplitButtonContext);
  return (
    <ButtonImpl
      {...shared}
      {...props}
      className={clsx(splitButtonClasses('main'), props.className)}
      xstyle={itemStyle(shared, props)}
    />
  );
};

interface SplitButtonMenuProps extends Omit<DropdownMenuProps, 'children'> {
  icon?: ReactNode;
}

const SplitButtonMenu = ({
  icon = <ChevronDownIcon size={14} />,
  disabled,
  ...menuProps
}: SplitButtonMenuProps) => {
  const shared = use(SplitButtonContext);
  const interactionDisabled = disabled || shared.disabled || shared.loading;

  return (
    <DropdownMenu {...menuProps} disabled={interactionDisabled}>
      <ButtonImpl
        {...shared}
        className={splitButtonClasses('menu')}
        disabled={interactionDisabled}
        icon={icon}
        xstyle={itemStyle(shared, {})}
      />
    </DropdownMenu>
  );
};

type SplitButtonComponent = typeof SplitButton & {
  Main: typeof SplitButtonMain;
  Menu: typeof SplitButtonMenu;
};

(SplitButton as SplitButtonComponent).Main = SplitButtonMain;
(SplitButton as SplitButtonComponent).Menu = SplitButtonMenu;

export type { SplitButtonMenuProps, SplitButtonProps };
export default SplitButton as SplitButtonComponent;
