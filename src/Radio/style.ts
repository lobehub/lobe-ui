import * as stylex from '@stylexjs/stylex';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

const checked = ':is([data-checked]):not([data-disabled])';
const hover = ':hover:not([data-disabled], [data-checked])';
const disabled = ':is([data-disabled])';
const optionChecked = ':has([data-checked])';

export const styles = stylex.create({
  defaultIndicator: {
    height: 6,
    width: 6,
  },
  defaultSize: {
    height: 16,
    width: 16,
  },
  description: {
    color: cssVar.colorTextDescription,
    fontSize: '0.875em',
    lineHeight: 1.5,
  },
  field: {
    minWidth: 0,
  },
  group: {
    gap: 12,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  groupCompact: {
    gap: 8,
  },
  groupLabel: {
    color: cssVar.colorTextSecondary,
    fontSize: 13,
    fontWeight: 500,
    lineHeight: 1.5,
    marginBottom: 4,
  },
  groupVertical: {
    flexDirection: 'column',
  },
  indicator: {
    borderRadius: '50%',
    flex: 'none',
    backgroundColor: 'currentcolor',
    display: 'block',
  },
  label: {
    gap: 8,
    alignItems: 'center',
    cursor: { 'default': 'pointer', ':has([data-disabled])': 'not-allowed' },
    display: 'inline-flex',
    userSelect: 'none',
  },
  root: {
    margin: 0,
    padding: 0,
    borderColor: {
      [checked]: `var(--lobe-radio-bg, ${cssVar.colorPrimary})`,
      default: cssVar.colorBorderSecondary,
      [disabled]: cssVar.colorFill,
      [hover]: cssVar.colorBorder,
    },
    borderRadius: '50%',
    borderStyle: 'solid',
    borderWidth: 1,
    flex: 'none',
    outline: 'none',
    transition: `background 150ms ${cssVar.motionEaseOut}, border-color 150ms ${cssVar.motionEaseOut}`,
    alignItems: 'center',
    backgroundColor: {
      [checked]: `var(--lobe-radio-bg, ${cssVar.colorPrimary})`,
      default: cssVar.colorBgContainer,
      [disabled]: cssVar.colorFill,
    },
    color: { default: cssVar.colorBgLayout, [disabled]: cssVar.colorText },
    cursor: { default: 'pointer', [disabled]: 'not-allowed' },
    display: 'inline-flex',
    justifyContent: 'center',
    opacity: { default: null, [disabled]: 0.25 },
  },
  text: {
    display: 'flex',
    flexDirection: 'column',
  },
});

const optionStyles = stylex.create({
  cards: {
    padding: 12,
    borderColor: { default: cssVar.colorBorderSecondary, [optionChecked]: cssVar.colorPrimary },
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  pills: {
    borderColor: { default: cssVar.colorBorderSecondary, [optionChecked]: cssVar.colorPrimary },
    borderRadius: 9999,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingBlock: 4,
    paddingInline: 12,
  },
});

export const optionVariantStyles = {
  cards: optionStyles.cards,
  list: null,
  pills: optionStyles.pills,
};

export const radioStyles = {
  defaultIndicator: stylex.props(styles.defaultIndicator).className ?? '',
  defaultSize: stylex.props(styles.defaultSize).className ?? '',
  description: stylex.props(styles.description).className ?? '',
  field: stylex.props(styles.field).className ?? '',
  group: stylex.props(styles.group).className ?? '',
  groupCompact: stylex.props(styles.groupCompact).className ?? '',
  groupLabel: stylex.props(styles.groupLabel).className ?? '',
  groupVertical: stylex.props(styles.groupVertical).className ?? '',
  indicator: stylex.props(styles.indicator).className ?? '',
  label: stylex.props(styles.label).className ?? '',
  root: stylex.props(styles.root).className ?? '',
  text: stylex.props(styles.text).className ?? '',
} satisfies Record<keyof typeof styles, string>;
