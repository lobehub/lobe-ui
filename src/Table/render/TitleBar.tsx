'use client';

import { Search } from 'lucide-react';
import type { ReactNode } from 'react';

import { styleProps } from '@/styles/stylex/props';

import { tableClasses } from '../stable';
import { chromeStyles as styles } from '../style';
import type { TableSkinStyles } from './skinStyles';

interface TableTitleBarProps {
  count: number;
  onSearch?: (query: string) => void;
  query: string;
  rowsLabel: string;
  searchable?: boolean;
  searchLabel: string;
  skin: TableSkinStyles;
  title?: ReactNode;
}

export const TableTitleBar = ({
  count,
  onSearch,
  query,
  rowsLabel,
  searchLabel,
  searchable,
  skin,
  title,
}: TableTitleBarProps) => (
  <div {...styleProps([styles.titleBar, skin.titleBar], tableClasses('title-bar'))}>
    <div {...styleProps([styles.heading, skin.heading])}>
      {title !== undefined && title !== null && (
        <div {...styleProps([styles.title, skin.title])}>{title}</div>
      )}
      <span {...styleProps([styles.count, skin.count])}>
        {count} {rowsLabel}
      </span>
    </div>
    {searchable && (
      <div {...styleProps([styles.search, skin.search], tableClasses('search'))}>
        <Search {...styleProps([styles.searchIcon, skin.searchIcon])} size={14} />
        <input
          {...styleProps([styles.searchInput, skin.searchInput])}
          aria-label={searchLabel}
          placeholder={searchLabel}
          type="search"
          value={query}
          onChange={(event) => onSearch?.(event.target.value)}
        />
      </div>
    )}
  </div>
);
