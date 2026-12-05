'use client';

import clsx from 'clsx';
import { memo, useEffect, useRef, useState } from 'react';

import Favicon from '@/Favicon';
import citationMessages from '@/i18n/resources/en/citation';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';
import { useMergeRefs } from '@/utils/mergeRefs';

import { citationClasses } from './stable';
import { styles } from './style';
import type { CitationProps } from './type';

const safeUrl = (url?: string) => {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed : undefined;
  } catch {
    return undefined;
  }
};

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` Citation.
const Citation = memo<CitationProps>((rawProps) => {
  const [props, skin] = useSkin('citation', rawProps);
  const {
    className,
    classNames,
    index = 1,
    label,
    ref,
    snippet,
    source: sourceProp,
    style,
    styles: customStyles,
    texts,
    title,
    url,
  } = props;
  const { t } = useTranslation(citationMessages);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const mergedRef = useMergeRefs([rootRef, ref]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const parsed = safeUrl(url);
  const host = parsed?.hostname.replace(/^www\./, '');
  const source = sourceProp ?? host;
  const marker = label ?? String(index);
  const markerText = typeof marker === 'string' || typeof marker === 'number' ? marker : index;
  const sourceLabel = (texts?.source ?? t('citation.source')).replace(
    '{marker}',
    String(markerText),
  );

  return (
    <span
      ref={mergedRef}
      {...toDataAttributes({ open })}
      {...styleProps(
        [styles.root, skin.root],
        clsx(citationClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        aria-expanded={open}
        aria-label={sourceLabel}
        type="button"
        {...styleProps(
          [focusRing.info, styles.marker, skin.marker],
          clsx(citationClasses('marker'), classNames?.marker),
          customStyles?.marker,
        )}
        onClick={(event) => {
          event.stopPropagation();
          setOpen((value) => !value);
        }}
      >
        {marker}
      </button>
      {open && (
        <span
          role="dialog"
          {...styleProps(
            [styles.card, skin.card],
            clsx(citationClasses('card'), classNames?.card),
            customStyles?.card,
          )}
        >
          {source != null && source !== '' && (
            <span {...styleProps([styles.source, skin.source], citationClasses('source'))}>
              {host && <Favicon host={host} size={16} />}
              {source}
            </span>
          )}
          {title != null && (
            <span {...styleProps([styles.title, skin.title], citationClasses('title'))}>
              {title}
            </span>
          )}
          {snippet != null && (
            <span {...styleProps([styles.snippet, skin.snippet], citationClasses('snippet'))}>
              {snippet}
            </span>
          )}
          {parsed && (
            <a
              href={parsed.href}
              rel="noopener noreferrer"
              target="_blank"
              {...styleProps([styles.link, skin.link], citationClasses('link'))}
            >
              {texts?.openSource ?? t('citation.openSource')}
            </a>
          )}
        </span>
      )}
    </span>
  );
});

Citation.displayName = 'Citation';

export default Citation;
