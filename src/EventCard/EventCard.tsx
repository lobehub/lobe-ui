'use client';

import clsx from 'clsx';
import { Clock, MapPin, Users } from 'lucide-react';
import { Fragment, memo, type ReactNode, useMemo } from 'react';

import Button from '@/Button';
import cardsMessages from '@/i18n/resources/en/cards';
import { useTranslation } from '@/i18n/useTranslation';
import { useSkin } from '@/styles/skin';
import { styleProps } from '@/styles/stylex/props';
import Tag from '@/Tag';

import CoverImage from './CoverImage';
import { eventCardClasses } from './stable';
import { dotStyles, styles } from './style';
import type { EventCardProps } from './type';

const parseDate = (input?: string): Date | null => {
  if (!input) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const d = new Date(input);
  return Number.isNaN(d.getTime()) ? null : d;
};

const DOTS = [0, 1, 2] as const;

// Adapted from CopilotKit (MIT), `renderers/domain.tsx` EventCard.
const EventCard = memo<EventCardProps>((rawProps) => {
  const [props, skin] = useSkin('eventCard', rawProps);
  const {
    actionLabel,
    actionRender,
    attendees,
    className,
    classNames,
    date,
    description,
    host,
    image,
    locale = 'en-US',
    onAction,
    ref,
    style,
    styles: customStyles,
    tagRender,
    tags: tagsProp,
    texts,
    time,
    title,
    venue,
    ...rest
  } = props;
  const { t } = useTranslation(cardsMessages);
  const d = useMemo(() => parseDate(date), [date]);
  const tags = (tagsProp ?? []).filter((tag) => typeof tag === 'string' && tag);
  const hasAttendees = typeof attendees === 'number' && Number.isFinite(attendees);
  const timeLine = [!d ? date : null, time].filter(Boolean);
  const label = actionLabel ?? t('eventCard.rsvp');

  let action: ReactNode = null;
  if (onAction) {
    action = actionRender ? (
      actionRender({ label, onClick: onAction })
    ) : (
      <Button className={eventCardClasses('action')} variant="primary" onClick={onAction}>
        {label}
      </Button>
    );
  }

  return (
    <div
      ref={ref}
      {...rest}
      {...styleProps(
        [styles.root, skin.root],
        clsx(eventCardClasses(), className, classNames?.root),
        { ...style, ...customStyles?.root },
      )}
    >
      {image ? (
        <div
          {...styleProps(
            styles.cover,
            clsx(eventCardClasses('cover'), classNames?.cover),
            customStyles?.cover,
          )}
        >
          <CoverImage alt={typeof title === 'string' ? title : ''} src={image} />
          <div {...styleProps(styles.coverFade)} />
        </div>
      ) : null}
      <div
        {...styleProps(
          [styles.body, image ? styles.bodyWithCover : styles.bodyNoCover],
          clsx(eventCardClasses('body'), classNames?.body),
          customStyles?.body,
        )}
      >
        <div
          {...styleProps(
            [styles.date, skin.date],
            clsx(eventCardClasses('date'), classNames?.date),
            customStyles?.date,
          )}
        >
          <span {...styleProps([styles.month, skin.month], eventCardClasses('month'))}>
            {d
              ? d.toLocaleDateString(locale, { month: 'short' })
              : (texts?.date ?? t('eventCard.date'))}
          </span>
          <span {...styleProps(styles.day, eventCardClasses('day'))}>{d ? d.getDate() : '?'}</span>
          <span {...styleProps(styles.weekday, eventCardClasses('weekday'))}>
            {d ? d.toLocaleDateString(locale, { weekday: 'short' }) : ''}
          </span>
        </div>
        <div {...styleProps([styles.main, !!image && styles.mainWithCover])}>
          <span {...styleProps([styles.title, skin.title], eventCardClasses('title'))}>
            {title}
          </span>
          <div {...styleProps([styles.meta, skin.meta], eventCardClasses('meta'))}>
            {timeLine.length > 0 ? (
              <span {...styleProps(styles.metaRow, eventCardClasses('time'))}>
                <Clock aria-hidden size={14} style={{ flexShrink: 0 }} />
                {timeLine.map((part, i) => (
                  <span key={i}>
                    {i > 0 ? ', ' : null}
                    {part}
                  </span>
                ))}
              </span>
            ) : null}
            {venue ? (
              <span {...styleProps(styles.metaRow, eventCardClasses('venue'))}>
                <MapPin aria-hidden size={14} style={{ flexShrink: 0 }} />
                <span {...styleProps(styles.truncate)}>{venue}</span>
              </span>
            ) : null}
            {host ? (
              <span {...styleProps(styles.metaRow, eventCardClasses('host'))}>
                <Users aria-hidden size={14} style={{ flexShrink: 0 }} />
                <span {...styleProps(styles.truncate)}>
                  {typeof host === 'string'
                    ? (texts?.hostedBy ?? t('eventCard.hostedBy')).replace('{host}', host)
                    : host}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {description ? (
        <p {...styleProps([styles.description, skin.description], eventCardClasses('description'))}>
          {description}
        </p>
      ) : null}
      {tags.length > 0 ? (
        <div {...styleProps(styles.tags, eventCardClasses('tags'))}>
          {tags.map((tag, index) => (
            <Fragment key={tag}>
              {tagRender ? (
                tagRender(tag, index)
              ) : (
                <Tag className={eventCardClasses('tag')}>{tag}</Tag>
              )}
            </Fragment>
          ))}
        </div>
      ) : null}
      {hasAttendees || onAction ? (
        <div
          {...styleProps(
            [styles.footer, skin.footer],
            clsx(eventCardClasses('footer'), classNames?.footer),
            customStyles?.footer,
          )}
        >
          {hasAttendees ? (
            <span
              {...styleProps([styles.attendees, skin.attendees], eventCardClasses('attendees'))}
            >
              <span aria-hidden {...styleProps(styles.dots)}>
                {DOTS.map((i) => (
                  <span key={i} {...styleProps([styles.dot, dotStyles[i]])} />
                ))}
              </span>
              {(texts?.going ?? t('eventCard.going')).replace(
                '{count}',
                attendees.toLocaleString(locale),
              )}
            </span>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
    </div>
  );
});

EventCard.displayName = 'EventCard';

export default EventCard;
