import * as stylex from '@stylexjs/stylex';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { SkinRegistry } from '@/styles/skin';
import Tag from '@/Tag';

const highlighted = ':is([data-highlighted])';
const inHighlighted = ':is([data-highlighted] *)';
const highlightFill = `color-mix(in oklch, ${a2ui.accent} 7%, transparent)`;

// Adapted from CopilotKit a2ui-playground (MIT), `ComparisonTable` in `renderers/data.tsx`.
const styles = stylex.create({
  cell: {
    paddingBlock: 10,
    paddingInline: 12,
    backgroundColor: { default: null, [highlighted]: highlightFill },
  },
  check: {
    backgroundColor: `color-mix(in oklch, ${a2ui.positive} 16%, transparent)`,
    // Baseline-aligned like the playground: the chip's bottom sits on the text baseline.
    verticalAlign: 'baseline',
  },
  cross: {
    color: `color-mix(in oklab, ${a2ui.fgMuted} 45%, transparent)`,
  },
  feature: {
    paddingBlock: 10,
    color: a2ui.fg85,
    fontSize: 12.5,
  },
  featureHead: {
    color: a2ui.fgMuted,
    fontSize: 11.5,
    fontWeight: 500,
  },
  line: {
    borderBlockEndColor: a2ui.line,
  },
  option: {
    paddingInline: 12,
    backgroundColor: { default: null, [highlighted]: highlightFill },
  },
  optionName: {
    color: { default: a2ui.fg80, [inHighlighted]: a2ui.fg },
    fontSize: 12.5,
    fontWeight: 600,
  },
  root: {
    fontSize: null,
  },
  table: {
    borderBlockStartColor: a2ui.line,
  },
  value: {
    color: a2ui.fg90,
    fontSize: 12.5,
  },
});

export const comparisonTableSkin: SkinRegistry['comparisonTable'] = {
  props: {
    badgeRender: (label) => (
      <Tag color="accent" shape="round" size="small">
        {label}
      </Tag>
    ),
  },
  styles: () => ({
    cell: styles.cell,
    check: styles.check,
    cross: styles.cross,
    feature: styles.feature,
    featureHead: styles.featureHead,
    headRow: styles.line,
    option: styles.option,
    optionName: styles.optionName,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    row: styles.line,
    table: styles.table,
    title: a2uiStyles.title,
    value: styles.value,
  }),
};
