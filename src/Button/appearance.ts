import type { ButtonProps, ButtonType, ButtonVariant } from './type';

export interface ButtonAppearance {
  danger: boolean;
  /** Only the deprecated `ghost type="primary"` has a primary-colored ghost look. */
  primaryGhost: boolean;
  variant: ButtonVariant;
}

type AppearanceInput = Pick<ButtonProps, 'danger' | 'ghost' | 'variant'> & {
  type?: ButtonType;
};

// The deprecated `type` / `ghost` pair keeps its 6.26 look: `text` (and `ghost`) carried a
// hover wash, which is `ghost` now; `text` itself is the surface-free variant.
const legacyVariant = (type: ButtonType = 'default', ghost = false): ButtonVariant => {
  if (type === 'link') return 'link';
  if (type === 'text' || ghost) return 'ghost';
  switch (type) {
    case 'primary': {
      return 'primary';
    }
    case 'dashed': {
      return 'dashed';
    }
    case 'fill': {
      return 'secondary';
    }
    default: {
      return 'outline';
    }
  }
};

/** Resolves `variant` / `danger`, falling back to the deprecated `type` / `ghost`. */
export const resolveButtonAppearance = ({
  danger,
  ghost,
  type,
  variant,
}: AppearanceInput): ButtonAppearance => {
  const resolved = variant ?? legacyVariant(type, ghost);
  return {
    danger: Boolean(danger) || resolved === 'destructive',
    primaryGhost: variant === undefined && Boolean(ghost) && type === 'primary',
    variant: resolved,
  };
};

/**
 * The variant a component gives a Button whose props its caller can still override, such as
 * a modal's `okButtonProps`. Spread it after the caller's props: it yields to the caller's
 * `variant`, and steps aside (`undefined`) when the caller decides through the deprecated
 * `type` / `ghost`, which then resolve as before. `danger` needs nothing: it applies to any
 * variant.
 */
export const withDefaultVariant = (
  props: Pick<AppearanceInput, 'ghost' | 'type' | 'variant'> | undefined,
  variant: ButtonVariant,
): { variant?: ButtonVariant } => {
  const { ghost, type, variant: own } = props ?? {};
  return { variant: own ?? (type !== undefined || ghost ? undefined : variant) };
};
