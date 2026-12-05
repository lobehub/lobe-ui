import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';

import type { CheckboxProps } from '@/Checkbox';

export interface RecipeCardClassNames {
  cover?: string;
  header?: string;
  ingredients?: string;
  root?: string;
  steps?: string;
}

export interface RecipeCardStyles {
  cover?: CSSProperties;
  header?: CSSProperties;
  ingredients?: CSSProperties;
  root?: CSSProperties;
  steps?: CSSProperties;
}

export interface RecipeCardTexts {
  ingredients?: string;
  /** Servings chip; `{count}` is replaced. @default '{count} servings' */
  servings?: string;
  steps?: string;
}

export interface RecipeCardChip {
  /** Leading icon of a `meta` chip. */
  icon?: ReactNode;
  /** `meta`: time, servings or difficulty. `tag`: one of `tags`. */
  kind: 'meta' | 'tag';
  label: string;
}

export interface RecipeCardCheckboxInfo {
  checked: boolean;
  /** Index of the ingredient. */
  index: number;
}

export interface RecipeCardProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'defaultChecked'
> {
  /**
   * Draws an ingredient's checkbox in place of `Checkbox`; `props` carries `checked`, `onChange`
   * and the alignment style.
   */
  checkboxRender?: (props: CheckboxProps, info: RecipeCardCheckboxInfo) => ReactNode;
  /** Indexes of the ticked ingredients (controlled). */
  checked?: number[];
  /**
   * Draws a chip under the title in place of `Tag`; add `recipeCardClasses('chip')` (or `'tag'`)
   * to keep the stable class name.
   */
  chipRender?: (chip: RecipeCardChip) => ReactNode;
  classNames?: RecipeCardClassNames;
  /** Indexes ticked at first (uncontrolled). */
  defaultChecked?: number[];
  /** e.g. "Easy". */
  difficulty?: string;
  /** Cover image URL; the title sits on its faded lower edge. */
  image?: string;
  /** The checklist: each line can be ticked off. */
  ingredients: string[];
  /** Fires with the ticked indexes, in ascending order. */
  onCheckedChange?: (checked: number[]) => void;
  ref?: Ref<HTMLDivElement>;
  servings?: number;
  /** Numbered method steps. */
  steps: string[];
  styles?: RecipeCardStyles;
  /** Tinted chips after the time, servings and difficulty, e.g. "Vegetarian". */
  tags?: string[];
  /** Overrides the built-in `recipeCard.*` texts. */
  texts?: RecipeCardTexts;
  /** e.g. "25 min". */
  time?: string;
  title: ReactNode;
}
