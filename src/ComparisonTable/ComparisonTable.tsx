'use client';

// Adapted from CopilotKit (MIT), `ComparisonTable` in `renderers/data.tsx`.
import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import { memo, type ReactNode, useEffect, useRef, useState } from 'react';

import comparisonTableMessages from '@/i18n/resources/en/comparisonTable';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';

import { comparisonTableClasses } from './stable';
import { styles } from './style';
import type { ComparisonTableProps, ComparisonTableValue } from './type';

type Fade = 'none' | 'left' | 'right' | 'both';

const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

const useScrollFade = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState<Fade>('none');
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const left = el.scrollLeft > 2;
      const right = max > 2 && el.scrollLeft < max - 2;
      setFade(left && right ? 'both' : left ? 'left' : right ? 'right' : 'none');
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(el);
    if (el.firstElementChild) observer?.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, []);
  return { fade, ref };
};

const fadeStyles = {
  both: styles.fadeBoth,
  left: styles.fadeLeft,
  none: null,
  right: styles.fadeRight,
};

const ComparisonTable = memo<ComparisonTableProps>((rawProps) => {
  const [props, skin] = useSkin('comparisonTable', rawProps);
  const {
    badgeRender,
    className,
    classNames,
    featureLabel,
    highlight = -1,
    options,
    recommendedLabel,
    ref,
    rows,
    style,
    styles: customStyles,
    title,
    ...rest
  } = props;
  const { t } = useTranslation(comparisonTableMessages);
  const { fade, ref: scrollRef } = useScrollFade();
  const hasTitle = title !== undefined && title !== null && title !== false;
  const badgeLabel = recommendedLabel ?? t('comparisonTable.recommended');

  const renderValue = (value: ComparisonTableValue): ReactNode => {
    if (value === true)
      return (
        <span {...styleProps([styles.check, skin.check])}>
          <Check aria-label={t('comparisonTable.yes')} size={12} strokeWidth={3} />
        </span>
      );
    if (value === false)
      return (
        <X
          {...styleProps([styles.cross, skin.cross])}
          aria-label={t('comparisonTable.no')}
          size={14}
        />
      );
    if (value === null || value === undefined || value === '')
      return <span {...styleProps(styles.empty)}>-</span>;
    return (
      <span {...styleProps([styles.value, skin.value])}>
        {typeof value === 'number' ? numberFormat.format(value) : value}
      </span>
    );
  };

  return (
    <div
      ref={ref}
      {...styleProps(
        [styles.root, skin.root],
        clsx(comparisonTableClasses(), className, classNames?.root),
        { ...customStyles?.root, ...style },
      )}
      {...rest}
    >
      {hasTitle && (
        <div
          {...styleProps(
            styles.header,
            clsx(comparisonTableClasses('header'), classNames?.header),
            customStyles?.header,
          )}
        >
          <h3
            {...styleProps(
              [styles.title, skin.title],
              clsx(comparisonTableClasses('title'), classNames?.title),
              customStyles?.title,
            )}
          >
            {title}
          </h3>
        </div>
      )}
      <div ref={scrollRef} {...styleProps([styles.scroll, fadeStyles[fade]])}>
        <table
          {...styleProps(
            [styles.table, hasTitle && styles.tableRuled, skin.table],
            clsx(comparisonTableClasses('table'), classNames?.table),
            customStyles?.table,
          )}
        >
          <thead>
            <tr {...styleProps([styles.headRow, skin.headRow])}>
              <th {...styleProps([styles.featureHead, skin.featureHead])} scope="col">
                {featureLabel ?? t('comparisonTable.feature')}
              </th>
              {options.map((option, index) => (
                <th
                  data-highlighted={index === highlight || undefined}
                  key={index}
                  scope="col"
                  {...styleProps(
                    [styles.optionHead, index === highlight && styles.highlightHead, skin.option],
                    comparisonTableClasses('option'),
                  )}
                >
                  <div {...styleProps(styles.optionInner)}>
                    {index === highlight &&
                      (badgeRender ? (
                        badgeRender(badgeLabel)
                      ) : (
                        <Tag color="purple" size="small">
                          {badgeLabel}
                        </Tag>
                      ))}
                    <span {...styleProps([styles.optionName, skin.optionName])}>{option}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} {...styleProps([styles.row, skin.row])}>
                <td
                  {...styleProps([styles.feature, skin.feature], comparisonTableClasses('feature'))}
                >
                  {row.feature}
                </td>
                {options.map((_, index) => (
                  <td
                    data-highlighted={index === highlight || undefined}
                    key={index}
                    {...styleProps(
                      [styles.cell, index === highlight && styles.highlight, skin.cell],
                      comparisonTableClasses('cell'),
                    )}
                  >
                    {renderValue(row.values?.[index])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
});

ComparisonTable.displayName = 'ComparisonTable';

export default ComparisonTable;
