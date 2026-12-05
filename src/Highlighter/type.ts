import type { CSSProperties, ReactNode, Ref } from 'react';

import type { ActionIconProps } from '@/ActionIcon';
import type { FlexboxProps } from '@/Flex';
import type { DivProps } from '@/types';

import type { BundledHighlighterTheme } from './const';

export interface SyntaxHighlighterProps extends DivProps {
  animated?: boolean;
  children: string;
  enableTransformer?: HighlighterProps['enableTransformer'];
  language: HighlighterProps['language'];
  ref?: Ref<HTMLDivElement>;
  theme?: HighlighterProps['theme'];
  variant?: HighlighterProps['variant'];
}

export interface HighlighterProps extends Omit<FlexboxProps, 'children' | 'wrap'> {
  actionIconSize?: ActionIconProps['size'];
  actionsRender?: (props: {
    actionIconSize: ActionIconProps['size'];
    content: string;
    getContent: () => string;
    language: string;
    originalNode: ReactNode;
  }) => ReactNode;
  allowChangeLanguage?: boolean;
  animated?: boolean;
  bodyRender?: (props: { content: string; language: string; originalNode: ReactNode }) => ReactNode;
  children: string;
  classNames?: {
    body?: string;
    content?: string;
    header?: string;
  };
  /**
   * `fullFeatured`: show the expand / collapse toggle and fold the code on a header click; `false`
   * keeps the code always shown.
   * @default true
   */
  collapsible?: boolean;
  copyable?: boolean;
  defaultExpand?: boolean;
  /**
   * @deprecated Notation transformers (`// [!code ++]` etc.) are no longer supported; this prop has no effect.
   */
  enableTransformer?: boolean;
  fileName?: string;
  fullFeatured?: boolean;
  icon?: ReactNode;
  language: string;
  shadow?: boolean;
  showLanguage?: boolean;
  styles?: {
    body?: CSSProperties;
    content?: CSSProperties;
    header?: CSSProperties;
  };
  theme?: 'lobe-theme' | BundledHighlighterTheme;
  /**
   * @default 'filled'
   */
  variant?: 'filled' | 'outlined' | 'borderless';
  wrap?: boolean;
}
