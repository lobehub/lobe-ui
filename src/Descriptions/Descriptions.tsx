'use client';

import clsx from 'clsx';
import { memo } from 'react';

import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import { toDataAttributes } from '@/utils/bem';

import { descriptionsClasses } from './stable';
import { styles } from './style';
import type { DescriptionsItem, DescriptionsProps } from './type';

const renderDefaultValue = (item: DescriptionsItem) => item.children;

const Descriptions = memo<DescriptionsProps>((rawProps) => {
  const [props, skin] = useSkin('descriptions', rawProps);
  const {
    bordered = false,
    className,
    classNames,
    colon = true,
    column = 1,
    extra,
    items,
    ref,
    styles: customStyles,
    style,
    title,
    valueRender = renderDefaultValue,
    ...rest
  } = props;
  const columnCount = Math.max(1, Math.floor(column));

  let cursor = 0;
  const placements = items.map((item) => {
    const span = Math.min(Math.max(Math.floor(item.span ?? 1), 1), columnCount);
    if (cursor + span > columnCount) cursor = 0;
    const start = cursor;
    cursor = (cursor + span) % columnCount;
    return { span, start };
  });

  return (
    <div
      ref={ref}
      {...toDataAttributes({ bordered })}
      {...rest}
      {...styleProps([styles.root, skin.root], clsx(descriptionsClasses(), className), style)}
    >
      {(title != null || extra != null) && (
        <div {...styleProps([styles.header, skin.header], descriptionsClasses('header'))}>
          <div {...styleProps([styles.title, skin.title], descriptionsClasses('title'))}>
            {title}
          </div>
          {extra != null && (
            <div {...styleProps([styles.extra, skin.extra], descriptionsClasses('extra'))}>
              {extra}
            </div>
          )}
        </div>
      )}
      <dl
        {...styleProps(
          [
            styles.list,
            styles.columns(`repeat(${columnCount}, auto minmax(0, 1fr))`),
            bordered && styles.bordered,
            skin.list,
          ],
          descriptionsClasses('list'),
        )}
      >
        {items.map((item, index) => {
          const { span, start } = placements[index];
          const contentStart = String(start * 2 + 2);

          return (
            <div
              key={item.key ?? index}
              {...styleProps([styles.item, skin.item], descriptionsClasses('item'))}
            >
              <dt
                {...styleProps(
                  [
                    styles.label,
                    styles.placement(String(start * 2 + 1)),
                    bordered && [styles.borderedCell, styles.borderedLabel],
                    skin.label,
                  ],
                  clsx(descriptionsClasses('label'), classNames?.label),
                  customStyles?.label,
                )}
              >
                {item.label}
                {colon && item.label != null ? ':' : null}
              </dt>
              <dd
                {...styleProps(
                  [
                    styles.content,
                    styles.placement(
                      span > 1 ? `${contentStart} / span ${span * 2 - 1}` : contentStart,
                    ),
                    bordered && styles.borderedCell,
                    skin.content,
                  ],
                  clsx(descriptionsClasses('content'), classNames?.content),
                  customStyles?.content,
                )}
              >
                {valueRender(item, index)}
                {item.hint != null && (
                  <div {...styleProps([styles.hint, skin.hint], descriptionsClasses('hint'))}>
                    {item.hint}
                  </div>
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
});

Descriptions.displayName = 'Descriptions';

export default Descriptions;
