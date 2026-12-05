'use client';

import clsx from 'clsx';
import {
  Fragment,
  isValidElement,
  type KeyboardEvent,
  memo,
  type MouseEvent,
  type ReactNode,
} from 'react';

import Button from '@/Button';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';
import { toDataAttributes } from '@/utils/bem';

import { entityCardClasses } from './stable';
import { styles } from './style';
import type {
  EntityCardAction,
  EntityCardBadge,
  EntityCardBadgeColor,
  EntityCardProps,
} from './type';

const isBadgeConfig = (value: unknown): value is EntityCardBadge =>
  !!value &&
  typeof value === 'object' &&
  !isValidElement(value) &&
  !Array.isArray(value) &&
  'label' in value;

const TAG_COLOR: Record<EntityCardBadgeColor, string | undefined> = {
  danger: 'error',
  default: undefined,
  discovery: 'purple',
  info: 'info',
  secondary: undefined,
  success: 'success',
  warning: 'warning',
};

const BUTTON_APPEARANCE = {
  ghost: { variant: 'ghost' },
  outline: { variant: 'outline' },
  soft: { variant: 'secondary' },
  solid: { variant: 'primary' },
} as const;

const openUrl = (href: string) => {
  if (typeof window !== 'undefined') window.open(href, '_blank', 'noopener,noreferrer');
};

const STAR_PATH =
  'M12 2.2l2.86 6.6 7.14.62-5.42 4.72 1.62 7.02L12 17.4l-6.2 3.76 1.62-7.02L2 9.42l7.14-.62z';

// Drawn as SVG at the advance of text stars (`★`), so they look the same whatever symbol font the
// system has.
const Stars = ({ value }: { value: number }) => {
  const filled = Math.round(value);
  return (
    <span aria-hidden {...styleProps(styles.stars, entityCardClasses('stars'))}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg
          data-filled={index < filled || undefined}
          key={index}
          viewBox="0 0 24 24"
          {...styleProps([styles.star, index < filled ? styles.starFill : styles.starEmpty])}
        >
          <path d={STAR_PATH} />
        </svg>
      ))}
    </span>
  );
};

// Adapted from CopilotKit Gen UI 2.0 standard catalog (MIT), `standard/composites.tsx` EntityCard.
const EntityCard = memo<EntityCardProps>((rawProps) => {
  const [props, skin] = useSkin('entityCard', rawProps);
  const {
    actionRender,
    actions,
    badge,
    badgeRender,
    className,
    classNames,
    description,
    href,
    image,
    imageAlt,
    imageAspectRatio = '4 / 3',
    layout = 'vertical',
    meta,
    onAction,
    onClick,
    rating,
    ratingCount,
    ref,
    style,
    styles: customStyles,
    subtitle,
    title,
    width,
  } = props;
  const horizontal = layout === 'horizontal';
  const clickable = !!href || !!onClick;
  const shownActions = (actions ?? []).slice(0, 3);

  const activate = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
    if (onClick) onClick(event as MouseEvent<HTMLElement>);
    else if (href) openUrl(href);
  };

  const runAction = (action: EntityCardAction, index: number, event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    if (action.onClick) action.onClick(event);
    else if (action.href) openUrl(action.href);
    else onAction?.(action, index);
  };

  const badgeNode: ReactNode = (() => {
    if (badge == null || badge === false) return null;
    if (!isBadgeConfig(badge)) return badge;
    const color = badge.color ?? 'default';
    if (badgeRender) return badgeRender({ ...badge, color });
    return (
      <Tag className={entityCardClasses('badge')} color={TAG_COLOR[color]} size="small">
        {badge.label}
      </Tag>
    );
  })();

  const clampedRating = rating === undefined ? undefined : Math.max(0, Math.min(5, rating));

  const imageNode =
    image == null ? null : typeof image === 'string' ? (
      <img
        alt={imageAlt ?? (typeof title === 'string' ? title : '')}
        loading="lazy"
        src={image}
        {...styleProps(
          [styles.image, horizontal && styles.imageHorizontal],
          clsx(entityCardClasses('image'), classNames?.image),
          {
            ...(horizontal ? undefined : { aspectRatio: imageAspectRatio }),
            ...customStyles?.image,
          },
        )}
      />
    ) : (
      <div
        {...styleProps(
          [styles.imageSlot, horizontal && styles.imageHorizontal],
          clsx(entityCardClasses('image'), classNames?.image),
          {
            ...(horizontal ? undefined : { aspectRatio: imageAspectRatio }),
            ...customStyles?.image,
          },
        )}
      >
        {image}
      </div>
    );

  return (
    <div
      ref={ref}
      role={clickable ? 'link' : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={clickable ? activate : undefined}
      onKeyDown={
        clickable
          ? (event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                activate(event);
              }
            }
          : undefined
      }
      {...toDataAttributes({ clickable, layout })}
      {...styleProps(
        [
          styles.card,
          clickable && styles.cardClickable,
          styles.root,
          horizontal && styles.horizontal,
          clickable && styles.clickable,
          skin.root,
        ],
        clsx(entityCardClasses(), className, classNames?.root),
        { width: width ?? '100%', ...style, ...customStyles?.root },
      )}
    >
      {imageNode}
      <div
        {...styleProps(
          [styles.body, skin.body],
          clsx(entityCardClasses('body'), classNames?.body),
          customStyles?.body,
        )}
      >
        {(subtitle != null || badgeNode != null) && (
          <div {...styleProps(styles.head, entityCardClasses('head'))}>
            {subtitle != null && (
              <span
                {...styleProps([styles.subtitle, skin.subtitle], entityCardClasses('subtitle'))}
              >
                {subtitle}
              </span>
            )}
            {badgeNode}
          </div>
        )}
        <span
          {...styleProps(
            [styles.title, skin.title],
            clsx(entityCardClasses('title'), classNames?.title),
            customStyles?.title,
          )}
        >
          {title}
        </span>
        {clampedRating !== undefined && (
          <span
            aria-label={`${clampedRating} out of 5`}
            role="img"
            {...styleProps([styles.rating, skin.rating], entityCardClasses('rating'))}
          >
            <Stars value={clampedRating} />
            <span>{clampedRating.toFixed(1)}</span>
            {ratingCount !== undefined && <span>({ratingCount})</span>}
          </span>
        )}
        {description != null && (
          <span
            {...styleProps(
              [styles.clamp3, styles.description, skin.description],
              entityCardClasses('description'),
            )}
          >
            {description}
          </span>
        )}
        {meta != null && (
          <span {...styleProps([styles.meta, skin.meta], entityCardClasses('meta'))}>{meta}</span>
        )}
        {shownActions.length > 0 && (
          <div
            {...styleProps(
              styles.actions,
              clsx(entityCardClasses('actions'), classNames?.actions),
              customStyles?.actions,
            )}
          >
            {shownActions.map((action, index) => {
              const kind = action.variant ?? (action.href || onAction ? 'outline' : 'ghost');
              const key = action.key ?? index;
              const onActionClick = (event: MouseEvent<HTMLElement>) =>
                runAction(action, index, event);
              if (actionRender)
                return (
                  <Fragment key={key}>
                    {actionRender(action, { index, onClick: onActionClick, variant: kind })}
                  </Fragment>
                );
              return (
                <Button
                  className={entityCardClasses('action')}
                  key={key}
                  size="small"
                  {...BUTTON_APPEARANCE[kind]}
                  onClick={onActionClick}
                >
                  {action.label}
                </Button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

EntityCard.displayName = 'EntityCard';

export default EntityCard;
