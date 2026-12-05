'use client';

import * as stylex from '@stylexjs/stylex';
import { Check, Copy } from 'lucide-react';
import { useCallback } from 'react';

import { a2uiStyles } from '@/a2ui/internal/styles';
import { a2ui } from '@/a2ui/internal/tokens.stylex';
import type { HighlighterProps } from '@/Highlighter/type';
import { useCopied } from '@/hooks/useCopied';
import highlighterMessages from '@/i18n/resources/en/highlighter';
import { useTranslation } from '@/i18n/useTranslation';
import type { SkinRegistry } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { copyToClipboard } from '@/utils/copyToClipboard';

// Adapted from CopilotKit a2ui-playground (MIT): `renderers/content.tsx` CodeBlock.
const styles = stylex.create({
  actions: {
    opacity: 1,
    transition: null,
  },
  body: {
    borderBlockStartColor: a2ui.line,
    color: a2ui.fg,
    fontFamily: a2ui.fontFamilyCode,
    fontSize: 12.5,
    lineHeight: 1.65,
  },
  content: {
    color: a2ui.fg,
  },
  copy: {
    borderRadius: 8,
    borderStyle: 'none',
    gap: 4,
    paddingBlock: 4,
    paddingInline: 6,
    transitionDuration: '150ms',
    transitionProperty: 'color, background-color',
    alignItems: 'center',
    backgroundColor: { 'default': 'transparent', ':hover': a2ui.overlay5 },
    boxShadow: { 'default': null, ':focus-visible': `0 0 0 2px ${a2ui.ring}` },
    color: { 'default': a2ui.fgMuted, ':hover': a2ui.fg },
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: a2ui.fontFamily,
    fontSize: 11,
    lineHeight: 1.5,
    outline: 'none',
  },
  dot: {
    borderRadius: 999,
    backgroundColor: a2ui.overlay15,
    height: 8,
    width: 8,
  },
  dots: {
    gap: 4,
    display: 'flex',
  },
  header: {
    margin: 0,
    paddingBlock: 8,
    paddingInline: 14,
  },
  root: {
    '--lobe-highlighter-font-size': '12.5px',
    '--lobe-syntax-highlighter-line-gap': '0px',
    '--lobe-syntax-highlighter-padding-block': '12px',
    '--lobe-syntax-highlighter-padding-inline': '16px',
    'margin': 0,
    'minWidth': 0,
  },
  title: {
    gap: 8,
    paddingInline: 0,
    color: a2ui.fgMuted,
    filter: null,
    fontFamily: a2ui.fontFamilyCode,
    fontSize: 11,
    minWidth: 0,
    opacity: 1,
    transition: null,
  },
  titleText: {
    color: 'inherit',
    fontSize: 'inherit',
  },
});

const CopyLabel = ({ getContent }: { getContent: () => string }) => {
  const { t } = useTranslation(highlighterMessages);
  const { copied, setCopied } = useCopied();
  const handleCopy = useCallback(async () => {
    await copyToClipboard(getContent());
    setCopied();
  }, [getContent, setCopied]);

  return (
    <button {...styleProps(styles.copy)} type="button" onClick={handleCopy}>
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? t('highlighter.copied') : t('highlighter.copy')}
    </button>
  );
};

const actionsRender: HighlighterProps['actionsRender'] = ({ getContent, originalNode }) =>
  originalNode == null ? null : <CopyLabel getContent={getContent} />;

const dots = (
  <span {...styleProps(styles.dots)}>
    <span {...styleProps(styles.dot)} />
    <span {...styleProps(styles.dot)} />
    <span {...styleProps(styles.dot)} />
  </span>
);

export const highlighterSkin: SkinRegistry['highlighter'] = {
  props: {
    actionsRender,
    collapsible: false,
    fullFeatured: true,
    icon: dots,
    variant: 'outlined',
  },
  styles: () => ({
    actions: styles.actions,
    body: styles.body,
    content: styles.content,
    header: styles.header,
    root: [a2uiStyles.base, a2uiStyles.card, styles.root],
    title: styles.title,
    titleText: styles.titleText,
  }),
};
