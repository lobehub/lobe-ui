import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';

export interface ProfileStat {
  label: string;
  value: string | number;
}

export interface ProfileCardClassNames {
  banner?: string;
  body?: string;
  contacts?: string;
  root?: string;
  stats?: string;
}

export interface ProfileCardStyles {
  banner?: CSSProperties;
  body?: CSSProperties;
  contacts?: CSSProperties;
  root?: CSSProperties;
  stats?: CSSProperties;
}

export interface ProfileCardTexts {
  /** Joins the role and the company. @default 'at' */
  at?: string;
}

export interface ProfileCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Avatar image URL; the initials of `name` show while it loads or when it fails. */
  avatar?: string;
  bio?: string;
  classNames?: ProfileCardClassNames;
  company?: string;
  /** Shown as a `mailto:` link. */
  email?: string;
  location?: string;
  name: string;
  /** Shown as a `tel:` link. */
  phone?: string;
  ref?: Ref<HTMLDivElement>;
  role?: string;
  /** Up to four figures in a row, e.g. `{ label: 'Projects', value: '24' }`. */
  stats?: ProfileStat[];
  styles?: ProfileCardStyles;
  /** Draws each tag instead of the built-in lobe-ui `Tag`. */
  tagRender?: (tag: string) => ReactNode;
  tags?: string[];
  /** Overrides the built-in `profileCard.*` texts. */
  texts?: ProfileCardTexts;
  /** Shown without the protocol; opens in a new tab. */
  website?: string;
}
