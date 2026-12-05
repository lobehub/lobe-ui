'use client';

import * as stylex from '@stylexjs/stylex';
import clsx from 'clsx';
import katex from 'katex';
import { memo, useEffect, useMemo } from 'react';

import { useCdnFn } from '@/ConfigProvider';
import { KATEX_CSS_VERSION } from '@/ConfigProvider/cdnAssets';
import { useSkin } from '@/styles/skin';
import { cssVar } from '@/styles/stylex/cssVar.stylex';
import { styleProps } from '@/styles/stylex/props';

import { mathFormulaClasses } from './stable';
import type { MathFormulaProps } from './type';

/**
 * Adds the KaTeX stylesheet once when the page has none (`ConfigProvider` loads it with its default
 * web fonts; a host without them still gets typeset math). Same CDN and version as there.
 */
const useKatexStylesheet = () => {
  const genCdnUrl = useCdnFn();
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const loaded = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].some(
      (link) => /katex(?:\.min)?\.css/.test(link.href),
    );
    if (loaded || document.querySelector('[data-lobe-katex]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = genCdnUrl({ path: 'dist/katex.min.css', pkg: 'katex', version: KATEX_CSS_VERSION });
    link.dataset.lobeKatex = '';
    document.head.append(link);
  }, [genCdnUrl]);
};

const styles = stylex.create({
  block: {
    overflowX: 'auto',
    overflowY: 'hidden',
    paddingBlock: 3,
    display: 'block',
    maxInlineSize: '100%',
  },
  root: {
    color: cssVar.colorText,
  },
});

const MathFormula = memo<MathFormulaProps>((rawProps) => {
  const [props, skin] = useSkin('mathFormula', rawProps);
  const { block = false, className, displayMargin = true, ref, style, value, ...rest } = props;
  useKatexStylesheet();
  // KaTeX escapes the source and adds MathML for screen readers.
  const html = useMemo(
    () =>
      katex.renderToString(value ?? '', {
        displayMode: block,
        errorColor: 'var(--lobe-color-error)',
        strict: 'ignore',
        throwOnError: false,
        trust: false,
      }),
    [value, block],
  );
  // An inline style: the KaTeX stylesheet loads unlayered after ours.
  const shown = displayMargin
    ? html
    : html.replace('<span class="katex-display">', '<span class="katex-display" style="margin:0">');
  const Tag = block ? 'div' : 'span';
  return (
    <Tag
      dir="ltr"
      ref={ref as never}
      {...rest}
      {...styleProps(
        [styles.root, block && styles.block, skin.root],
        clsx(mathFormulaClasses(), className),
        style,
      )}
      dangerouslySetInnerHTML={{ __html: shown }}
      data-display={block ? 'block' : 'inline'}
    />
  );
});

MathFormula.displayName = 'MathFormula';

export default MathFormula;
