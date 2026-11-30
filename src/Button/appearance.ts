import type { ButtonColor, ButtonProps, ButtonType, ButtonVariant } from './type';

export interface ButtonAppearance {
  color: ButtonColor;
  variant: ButtonVariant;
}

type AppearanceInput = Pick<ButtonProps, 'color' | 'danger' | 'ghost' | 'variant'> & {
  type?: ButtonType;
};

// The deprecated `type` / `ghost` pair keeps its 6.x look: `text` (and `ghost`) carried a
// hover wash, which is `borderless` now; `text` itself is the surface-free variant.
const legacyVariant = (type: ButtonType = 'default', ghost = false): ButtonVariant => {
  if (type === 'link') return 'link';
  if (type === 'text' || ghost) return 'borderless';
  switch (type) {
    case 'primary': {
      return 'solid';
    }
    case 'dashed': {
      return 'dashed';
    }
    case 'fill': {
      return 'filled';
    }
    default: {
      return 'outlined';
    }
  }
};

/** Resolves `variant` / `color`, falling back to the deprecated `type` / `ghost` / `danger`. */
export const resolveButtonAppearance = ({
  color,
  danger,
  ghost,
  type,
  variant,
}: AppearanceInput): ButtonAppearance => ({
  color: color ?? (danger ? 'danger' : type === 'primary' ? 'primary' : 'default'),
  variant: variant ?? legacyVariant(type, ghost),
});

/**
 * The look a component gives a Button whose props its caller can still override, such as a
 * modal's `okButtonProps`. Spread it after the caller's props: each default yields to the
 * caller's `variant` / `color`, and steps aside (`undefined`) when the caller decides through
 * the deprecated `type` / `ghost` / `danger`, which then resolve as before.
 */
export const withDefaultAppearance = (
  props: AppearanceInput | undefined,
  defaults: ButtonAppearance,
): Partial<ButtonAppearance> => {
  const { color, danger, ghost, type, variant } = props ?? {};
  return {
    color: color ?? (danger || type !== undefined ? undefined : defaults.color),
    variant: variant ?? (type !== undefined || ghost ? undefined : defaults.variant),
  };
};
