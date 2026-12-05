'use client';

import clsx from 'clsx';
import { memo } from 'react';

import { useSkin } from '@/styles/skin';
import { focusRing } from '@/styles/stylex/focusRing';
import { styleProps } from '@/styles/stylex/props';

import { followUpClasses } from './stable';
import { styles } from './style';
import type { FollowUpItem, FollowUpProps } from './type';

const toItem = (item: string | FollowUpItem): FollowUpItem =>
  typeof item === 'string' ? { label: item, message: item } : item;

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` FollowUp.
const FollowUp = memo<FollowUpProps>((rawProps) => {
  const [props, skin] = useSkin('followUp', rawProps);
  const {
    className,
    classNames,
    items,
    onFollowUp,
    ref,
    style,
    styles: customStyles,
    title,
  } = props;
  if (items.length === 0) return null;
  return (
    <div
      ref={ref}
      {...styleProps(
        [styles.root, skin.root],
        clsx(followUpClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      {title != null && (
        <span
          {...styleProps(
            [styles.title, skin.title],
            clsx(followUpClasses('title'), classNames?.title),
            customStyles?.title,
          )}
        >
          {title}
        </span>
      )}
      <div
        {...styleProps(
          styles.items,
          clsx(followUpClasses('items'), classNames?.items),
          customStyles?.items,
        )}
      >
        {items.map((raw, index) => {
          const item = toItem(raw);
          const message =
            item.message ?? (typeof item.label === 'string' ? item.label : String(index));
          return (
            <button
              key={item.key ?? `${message}-${index}`}
              type="button"
              {...styleProps(
                [focusRing.info, styles.item, skin.item],
                clsx(followUpClasses('item'), classNames?.item),
                customStyles?.item,
              )}
              onClick={(event) => {
                event.stopPropagation();
                onFollowUp?.(message, item, index);
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
});

FollowUp.displayName = 'FollowUp';

export default FollowUp;
