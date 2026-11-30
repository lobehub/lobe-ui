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
  danger?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: ButtonProps['size'];
  /** @deprecated Use `variant`. */
  type?: ButtonProps['type'];
  variant?: ButtonProps['variant'];
}

interface SplitButtonProps extends SharedVisualProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const SplitButtonContext = createContext<SharedVisualProps>({});

const isSolid = ({ variant }: ButtonAppearance) =>
  variant === 'primary' || variant === 'destructive';

const SplitButton = ({
  children,
  className,
  style,
  danger,
  disabled,
  loading,
  size,
  type,
  variant,
}: SplitButtonProps) => {
  const shared = useMemo<SharedVisualProps>(
    () => ({ danger, disabled, loading, size, type, variant }),
    [danger, disabled, loading, size, type, variant],
  );
  const appearance = resolveButtonAppearance(shared);
  return (
    <SplitButtonContext value={shared}>
      <div
        {...toDataAttributes({
          danger: appearance.danger,
          loading,
          size,
          type,
          variant: appearance.variant,
        })}
        {...styleProps(
          [
            splitStyles.root,
            isSolid(appearance) &&
              (appearance.danger ? splitStyles.solidDanger : splitStyles.solidPrimary),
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

// Inside a solid group a solid item takes the group's hover fill, and a ghost one stays
// clear of it.
const itemFill = (appearance: ButtonAppearance) => {
  if (appearance.variant === 'ghost') return splitStyles.itemFillGhost;
  if (isSolid(appearance))
    return appearance.danger ? splitStyles.itemFillDanger : splitStyles.itemFillPrimary;
};

const itemStyle = (
  shared: SharedVisualProps,
  item: Pick<ButtonProps, 'danger' | 'ghost' | 'type' | 'variant'>,
) => {
  const solid = isSolid(resolveButtonAppearance(shared));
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
