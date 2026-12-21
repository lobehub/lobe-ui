import './style.css';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';

import { cssVar } from '@/styles/stylex/cssVar.stylex';

import { proTableClasses } from './stable';

export const PRO_PREFIX_CLS = 'lobe-pro-table';

const phone = '@media (max-width: 575px)';

const raw = stylex.create({
  alert: {
    borderRadius: cssVar.borderRadius,
    gap: 12,
    paddingBlock: 6,
    paddingInline: 12,
    alignItems: 'center',
    backgroundColor: `color-mix(in srgb, ${cssVar.colorPrimary} 8%, transparent)`,
    color: cssVar.colorText,
    display: 'flex',
    fontSize: cssVar.fontSize,
    justifyContent: 'space-between',
    marginBlockEnd: 12,
    minHeight: 40,
  },
  alertInfo: {
    flex: '1',
    gap: 12,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    minWidth: 0,
  },
  alertOption: {
    flex: 'none',
    gap: 8,
    alignItems: 'center',
    display: 'flex',
  },
  code: {
    borderRadius: cssVar.borderRadiusSM,
    paddingBlock: 1,
    paddingInline: 6,
    backgroundColor: cssVar.colorFillTertiary,
    fontFamily: cssVar.fontFamilyCode,
    fontSize: '0.9em',
  },
  copyable: {
    gap: 4,
    alignItems: 'center',
    display: 'inline-flex',
    maxWidth: '100%',
  },
  copyableText: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    minWidth: 0,
  },
  density: {
    padding: 4,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 140,
  },
  enumList: {
    gap: 8,
    display: 'inline-flex',
    flexWrap: 'wrap',
  },
  lightFilter: {
    gap: 8,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
  },
  lightFilterLabel: {
    'flex': 'none',
    'color': cssVar.colorTextSecondary,
    'fontSize': cssVar.fontSizeSM,
    'whiteSpace': 'nowrap',
    '::after': { content: "':'" },
  },
  lightFilterSwitch: {
    gap: 8,
    alignItems: 'center',
    display: 'inline-flex',
  },
  optionCell: {
    gap: 4,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  part: {
    minWidth: 0,
  },
  partBordered: {
    padding: 16,
    borderColor: cssVar.colorBorderSecondary,
    borderRadius: cssVar.borderRadiusLG,
    borderStyle: 'solid',
    borderWidth: 1,
  },
  search: {
    alignItems: 'center',
    columnGap: 24,
    display: 'grid',
    rowGap: 16,
  },
  searchFieldControl: {
    flex: '1',
    minWidth: 0,
  },
  searchLabelText: {
    overflow: 'hidden',
    display: 'block',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '100%',
    minWidth: 0,
  },
  setting: {
    paddingBlock: 4,
    display: 'flex',
    flexDirection: 'column',
    maxHeight: { default: 420, [phone]: 'none' },
    width: { default: 260, [phone]: '100%' },
  },
  settingGroupTitle: {
    paddingInline: 12,
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
    paddingBlockEnd: 2,
    paddingBlockStart: 6,
  },
  settingHeader: {
    paddingInline: { default: 12, [phone]: 16 },
    alignItems: 'center',
    borderBlockEndColor: cssVar.colorSplit,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
    display: 'flex',
    justifyContent: 'space-between',
    paddingBlockEnd: 8,
    paddingBlockStart: 4,
  },
  settingItemTag: {
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSizeSM,
  },
  settingItemTitle: {
    flex: '1',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  },
  settingList: {
    flex: '1',
    overflow: 'auto',
    paddingBlock: 4,
  },
  status: {
    gap: 8,
    alignItems: 'center',
    display: 'inline-flex',
  },
  statusDot: {
    borderRadius: '50%',
    flex: 'none',
    height: 6,
    width: 6,
  },
  title: {
    flex: 'none',
    gap: 4,
    alignItems: 'center',
    color: cssVar.colorText,
    display: 'flex',
    fontSize: cssVar.fontSizeLG,
    fontWeight: 600,
    minWidth: 0,
  },
  titleSub: {
    color: cssVar.colorTextDescription,
    fontSize: cssVar.fontSize,
    fontWeight: 'normal',
  },
  titleTooltip: {
    gap: 4,
    alignItems: 'center',
    display: 'inline-flex',
  },
  toolbar: {
    gap: 12,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    marginBlockEnd: 16,
  },
  toolbarActions: {
    flex: '1',
    gap: 8,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    marginInlineStart: 'auto',
    minWidth: 0,
  },
  toolbarOptions: {
    flex: 'none',
    gap: 2,
    alignItems: 'center',
    display: 'flex',
  },
});

const cls = (style: stylex.StyleXStyles) => stylex.props(style).className ?? '';

export const styles = {
  alert: cls(raw.alert),
  alertInfo: cls(raw.alertInfo),
  alertOption: cls(raw.alertOption),
  code: cls(raw.code),
  copyable: cls(raw.copyable),
  copyableText: cls(raw.copyableText),
  density: cls(raw.density),
  densityItem: `${PRO_PREFIX_CLS}-density-item`,
  enumList: cls(raw.enumList),
  indexBorder: `${PRO_PREFIX_CLS}-index-border`,
  lightFilter: cls(raw.lightFilter),
  lightFilterItem: `${PRO_PREFIX_CLS}-light-filter-item`,
  lightFilterLabel: cls(raw.lightFilterLabel),
  lightFilterSwitch: cls(raw.lightFilterSwitch),
  optionCell: cls(raw.optionCell),
  part: cls(raw.part),
  partBordered: cls(raw.partBordered),
  root: `${PRO_PREFIX_CLS}-root`,
  search: cls(raw.search),
  searchActions: `${PRO_PREFIX_CLS}-search-actions`,
  searchField: `${PRO_PREFIX_CLS}-search-field`,
  searchFieldControl: cls(raw.searchFieldControl),
  searchLabel: `${PRO_PREFIX_CLS}-search-label`,
  searchLabelText: cls(raw.searchLabelText),
  setting: cls(raw.setting),
  settingGroupTitle: cls(raw.settingGroupTitle),
  settingHeader: cls(raw.settingHeader),
  settingItem: `${PRO_PREFIX_CLS}-setting-item`,
  settingItemActions: `${PRO_PREFIX_CLS}-setting-item-actions`,
  settingItemTag: cls(raw.settingItemTag),
  settingItemTitle: cls(raw.settingItemTitle),
  settingList: cls(raw.settingList),
  status: cls(raw.status),
  statusDot: cls(raw.statusDot),
  statusProcessing: `${PRO_PREFIX_CLS}-status-processing`,
  title: cls(raw.title),
  titleSub: cls(raw.titleSub),
  titleTooltip: cls(raw.titleTooltip),
  toolbar: cls(raw.toolbar),
  toolbarActions: cls(raw.toolbarActions),
  toolbarOptions: cls(raw.toolbarOptions),
};

export const partClass = (
  cardBordered: boolean | { search?: boolean; table?: boolean } | undefined,
  part: 'search' | 'table',
) =>
  clsx(
    styles.part,
    (typeof cardBordered === 'object' ? cardBordered[part] : cardBordered) && styles.partBordered,
    `${PRO_PREFIX_CLS}-${part}`,
    proTableClasses(part === 'search' ? 'search' : 'card'),
  );
