import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react';

/** One cell: `true` draws a check, `false` a dash cross, `null` / `''` a muted dash; anything else is shown as is (numbers formatted). */
export type ComparisonTableValue = boolean | number | string | ReactNode | null | undefined;

export interface ComparisonTableRow {
  /** Row label, in the first column. */
  feature: ReactNode;
  /** One value per option, in `options` order. */
  values: ComparisonTableValue[];
}

export interface ComparisonTableClassNames {
  header?: string;
  root?: string;
  table?: string;
  title?: string;
}

export interface ComparisonTableStyles {
  header?: CSSProperties;
  root?: CSSProperties;
  table?: CSSProperties;
  title?: CSSProperties;
}

export interface ComparisonTableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Draws the badge above the highlighted option in place of the purple `Tag`. */
  badgeRender?: (label: ReactNode) => ReactNode;
  /** Class names of the parts. */
  classNames?: ComparisonTableClassNames;
  /** Header of the feature column; defaults to the `comparisonTable.feature` text ("Feature"). */
  featureLabel?: ReactNode;
  /**
   * Index of the recommended option: its column is tinted, ruled on top and badged, and its header
   * and cells carry `data-highlighted`.
   */
  highlight?: number;
  /** Option names, one column each. */
  options: ReactNode[];
  /** Badge above the highlighted option; defaults to the `comparisonTable.recommended` text ("Recommended"). */
  recommendedLabel?: ReactNode;
  ref?: Ref<HTMLDivElement>;
  /** Feature rows. */
  rows: ComparisonTableRow[];
  /** Inline styles of the parts. */
  styles?: ComparisonTableStyles;
  /** Card title, above the table. */
  title?: ReactNode;
}
