import './table.css';

import * as stylex from '@stylexjs/stylex';

import { plainClass } from '@/a2ui/internal/plainClass';
import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import type { TableProps } from '@/Table/type';

// Adapted from CopilotKit a2ui-playground (MIT), `DataTableView`.
const styles = stylex.create({
  card: {
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
  muted: {
    color: a2ui.fgMuted,
  },
  pagerButton: {
    backgroundColor: {
      'default': 'transparent',
      ':hover:not(:disabled)': a2ui.overlay6,
    },
    boxShadow: { 'default': null, ':focus-visible': `0 0 0 3px ${a2ui.ring}` },
  },
  rule: {
    borderBlockStartColor: a2ui.line,
  },
  searchInput: {
    'borderColor': { 'default': a2ui.input, ':focus-visible': a2ui.ring },
    'backgroundColor': a2ui.inputBg,
    'boxShadow': { 'default': null, ':focus-visible': `0 0 0 3px ${a2ui.ring}` },
    'color': a2ui.fg,
    '::placeholder': { color: a2ui.fgMuted },
  },
});

const ruledTable = plainClass('lobe-table-a2ui');

const defaults: Partial<TableProps<any>> = {
  emptyIcon: null,
  paginationVariant: 'compact',
  scroll: { x: 'max-content' },
  titleBar: true,
};

export const tableSkin: SkinRegistry['table'] = {
  props: defaults,
  styles: () => ({
    count: styles.muted,
    empty: styles.muted,
    frame: styles.rule,
    pager: styles.rule,
    pagerButton: styles.pagerButton,
    pagerIndex: styles.muted,
    pagerText: styles.muted,
    root: [a2uiStyles.base, a2uiStyles.card, styles.card],
    searchIcon: styles.muted,
    searchInput: styles.searchInput,
    table: ruledTable,
  }),
};
